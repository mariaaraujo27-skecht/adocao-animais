
const API_URL = window.location.protocol === "file:"
  ? "http://127.0.0.1:8000"
  : window.location.origin;

const form = document.querySelector("#animal-form");
const list = document.querySelector("#animal-list");
const message = document.querySelector("#message");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-edit");
const dialog = document.querySelector("#details-dialog");
const details = document.querySelector("#animal-details");

let editingId = null;

document.querySelector("#api-address").textContent = API_URL;

// MOSTRAR MENSAGENS

function notify(text, type = "success") {
  message.textContent = text;
  message.className = `message ${type}`;
  message.classList.remove("hidden");

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    message.classList.add("hidden");
  }, 5000);
}

// COMUNICAÇÃO COM A API

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira se o FastAPI está em execução e se o CORS está configurado."
    );
  }

  if (!response.ok) {
    let error = `Erro HTTP ${response.status}`;

    try {
      const data = await response.json();
      error = data.detail || data.mensagem || error;
    } catch {}

    throw new Error(error);
  }

  if (response.status === 204) return null;

  const text = await response.text();

  return text ? JSON.parse(text) : null;
}

// IDENTIFICAR ANIMAL

const animalId = a => a.id ?? a.animal_id;

// EMOJI CONFORME ESPÉCIE

function emoji(species = "") {
  const s = species.toLowerCase();

  if (s.includes("gato")) return "🐱";
  if (s.includes("coelho")) return "🐰";

  if (
    s.includes("ave") ||
    s.includes("pássaro") ||
    s.includes("passaro")
  ) return "🐦";

  return "🐶";
}

// CRIAR CARD DO ANIMAL

function makeCard(a) {
  const id = animalId(a);

  const card = document.createElement("article");
  card.className = "animal-card";

  const top = document.createElement("div");
  top.className = "animal-card-top";

  const avatar = document.createElement("span");
  avatar.className = "animal-avatar";
  avatar.textContent = emoji(a.especie);

  const status = document.createElement("span");

  status.className =
    `status ${
      String(a.status || "Disponível")
        .toLowerCase()
        .includes("dispon")
        ? ""
        : "other"
    }`;

  status.textContent = a.status || "Disponível";

  top.append(avatar, status);

  const name = document.createElement("h3");
  name.textContent = a.nome || "Animal sem nome";

  const subtitle = document.createElement("p");
  subtitle.className = "animal-subtitle";

  subtitle.textContent =
    `${a.especie || "Espécie"} • ${a.raca || "Raça não informada"}`;

  const meta = document.createElement("div");
  meta.className = "animal-meta";

  [
    `${a.idade ?? "—"} ano(s)`,
    `Porte ${a.porte || "—"}`
  ].forEach(t => {
    const span = document.createElement("span");
    span.textContent = t;
    meta.append(span);
  });

  const actions = document.createElement("div");
  actions.className = "card-actions";

  [
    ["Ver detalhes", () => showDetails(id), ""],
    ["Editar", () => editAnimal(id), ""],
    ["Excluir", () => removeAnimal(id, a.nome), "delete"]
  ].forEach(([label, fn, cls]) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    if (cls) button.className = cls;

    button.addEventListener("click", fn);

    actions.append(button);
  });

  card.append(top, name, subtitle, meta, actions);

  return card;
}

// CARREGAR ANIMAIS

async function loadAnimals() {
  list.replaceChildren();

  try {
    const result = await request("/animais");

    const animals = Array.isArray(result)
      ? result
      : (result?.animais || []);

    document.querySelector("#total-animals").textContent =
      animals.length;

    document.querySelector("#available-animals").textContent =
      animals.filter(a =>
        String(a.status || "Disponível")
          .toLowerCase()
          .includes("dispon")
      ).length;

    if (!animals.length) {
      const empty = document.createElement("div");

      empty.className = "empty-state";

      empty.textContent =
        "Ainda não há animais cadastrados. Adicione o primeiro pelo formulário!";

      list.append(empty);

      return;
    }

    animals.forEach(a => list.append(makeCard(a)));

  } catch (error) {
    document.querySelector("#total-animals").textContent = "—";
    document.querySelector("#available-animals").textContent = "—";

    const empty = document.createElement("div");

    empty.className = "empty-state";
    empty.textContent = error.message;

    list.append(empty);
  }
}

// LIMPAR FORMULÁRIO

function resetForm() {
  form.reset();

  editingId = null;

  document.querySelector("#form-title").textContent =
    "Adicionar animal";

  submitButton.textContent = "🐾 Cadastrar animal";

  cancelButton.classList.add("hidden");
}

// CAPTURAR DADOS DO FORMULÁRIO

function formData() {
  const data = new FormData(form);

  return {
    nome: String(data.get("nome")).trim(),
    especie: String(data.get("especie")).trim(),
    raca: String(data.get("raca")).trim(),
    idade: Number(data.get("idade")),
    porte: String(data.get("porte"))
  };
}

// CADASTRAR E ATUALIZAR ANIMAL

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!form.reportValidity()) return;

  const animal = formData();

  if (
    !animal.nome ||
    !animal.especie ||
    !animal.raca ||
    !animal.porte ||
    !Number.isInteger(animal.idade) ||
    animal.idade < 0
  ) {
    notify("Preencha todos os campos corretamente.", "error");
    return;
  }

  submitButton.disabled = true;

  try {
    if (editingId === null) {
      await request("/animais", {
        method: "POST",
        body: JSON.stringify(animal)
      });

      notify("Animal cadastrado com sucesso!");

    } else {
      await request(
        `/animais/${encodeURIComponent(editingId)}`,
        {
          method: "PUT",
          body: JSON.stringify(animal)
        }
      );

      notify("Animal atualizado com sucesso!");
    }

    resetForm();

    await loadAnimals();

  } catch (error) {
    notify(error.message, "error");

  } finally {
    submitButton.disabled = false;
  }
});

// EDITAR ANIMAL

async function editAnimal(id) {
  try {
    const a = await request(
      `/animais/${encodeURIComponent(id)}`
    );

    editingId = id;

    form.elements.nome.value = a.nome ?? "";
    form.elements.especie.value = a.especie ?? "";
    form.elements.raca.value = a.raca ?? "";
    form.elements.idade.value = a.idade ?? "";
    form.elements.porte.value = a.porte ?? "";

    document.querySelector("#form-title").textContent =
      `Editar ${a.nome || "animal"}`;

    submitButton.textContent = "Salvar alterações";

    cancelButton.classList.remove("hidden");

    form.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    form.elements.nome.focus();

  } catch (error) {
    notify(error.message, "error");
  }
}

// VER DETALHES

async function showDetails(id) {
  try {
    const a = await request(
      `/animais/${encodeURIComponent(id)}`
    );

    details.replaceChildren();

    [
      ["ID", animalId(a)],
      ["Nome", a.nome],
      ["Espécie", a.especie],
      ["Raça", a.raca],
      [
        "Idade",
        a.idade == null ? "—" : `${a.idade} ano(s)`
      ],
      ["Porte", a.porte],
      ["Status", a.status || "Disponível"]
    ].forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "detail-row";

      const key = document.createElement("span");
      key.textContent = label;

      const val = document.createElement("strong");
      val.textContent = value ?? "—";

      row.append(key, val);

      details.append(row);
    });

    dialog.showModal();

  } catch (error) {
    notify(error.message, "error");
  }
}

// EXCLUIR ANIMAL

async function removeAnimal(id, name) {
  if (
    !confirm(
      `Tem certeza de que deseja excluir ${name || "este animal"}?`
    )
  ) return;

  try {
    await request(
      `/animais/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );

    if (editingId === id) resetForm();

    notify("Animal excluído com sucesso!");

    await loadAnimals();

  } catch (error) {
    notify(error.message, "error");
  }
}

// EVENTOS DOS BOTÕES

cancelButton.addEventListener("click", resetForm);

document
  .querySelector("#refresh-button")
  .addEventListener("click", loadAnimals);

document
  .querySelector("#close-dialog")
  .addEventListener("click", () => dialog.close());

dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

// INICIAR SITE

loadAnimals();
