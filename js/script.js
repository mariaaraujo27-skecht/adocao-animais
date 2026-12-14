
// ENDEREÇO DA API

const API_URL = "http://127.0.0.1:8000";

const form = document.querySelector("#animal-form");
const animalList = document.querySelector("#animal-list");
const messageBox = document.querySelector("#message");
const loading = document.querySelector("#loading");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-button");
const cancelEditButton = document.querySelector("#cancel-edit");
const detailsDialog = document.querySelector("#details-dialog");
const detailsContainer = document.querySelector("#animal-details");

let editingId = null;

document.querySelector("#api-address").textContent = API_URL;


// MENSAGENS DE SUCESSO E ERRO

function showMessage(message, type = "success") {

  messageBox.textContent = message;
  messageBox.className = `message ${type}`;
  messageBox.classList.remove("hidden");

  window.clearTimeout(showMessage.timeout);

  showMessage.timeout = window.setTimeout(() => {
    messageBox.classList.add("hidden");
  }, 5000);

}


// CARREGAMENTO

function setLoading(isLoading) {

  loading.classList.toggle("hidden", !isLoading);

}


// FUNÇÃO DE COMUNICAÇÃO COM A API

async function apiRequest(path, options = {}) {

  let response;

  try {

    response = await fetch(`${API_URL}${path}`, {

      ...options,

      headers: {

        ...(options.body ? {
          "Content-Type": "application/json"
        } : {}),

        ...options.headers

      }

    });

  } catch (error) {

    throw new Error(
      "Não foi possível conectar à API. Verifique se o servidor FastAPI está ligado e se o endereço está correto."
    );

  }

  if (!response.ok) {

    let detail = `Erro HTTP ${response.status}`;

    try {

      const errorData = await response.json();

      detail = errorData.detail || errorData.mensagem || detail;

    } catch (_) {

      // Resposta de erro sem JSON.

    }

    throw new Error(detail);

  }

  if (response.status === 204) return null;

  const text = await response.text();

  return text ? JSON.parse(text) : null;

}


// IDENTIFICADOR DO ANIMAL

function getAnimalId(animal) {

  return animal.id ?? animal.animal_id;

}


// EMOJI DE ACORDO COM A ESPÉCIE

function animalEmoji(especie) {

  const value = String(especie || "").toLowerCase();

  if (value.includes("gato")) return "🐱";

  if (value.includes("coelho")) return "🐰";

  if (
    value.includes("ave") ||
    value.includes("pássaro") ||
    value.includes("passaro")
  ) {
    return "🐦";
  }

  return "🐶";

}


// CRIAÇÃO DOS CARDS

function createAnimalCard(animal) {

  const id = getAnimalId(animal);

  const status = animal.status || "Disponível";

  const statusClass = status.toLowerCase().includes("dispon")
    ? ""
    : "other";

  const card = document.createElement("article");

  card.className = "animal-card";

  const top = document.createElement("div");

  top.className = "animal-card-top";

  const avatar = document.createElement("span");

  avatar.className = "animal-avatar";

  avatar.textContent = animalEmoji(animal.especie);

  const statusBadge = document.createElement("span");

  statusBadge.className = `status ${statusClass}`;

  statusBadge.textContent = status;

  top.append(avatar, statusBadge);

  const name = document.createElement("h3");

  name.textContent = animal.nome || "Animal sem nome";

  const subtitle = document.createElement("p");

  subtitle.className = "animal-subtitle";

  subtitle.textContent =
    `${animal.especie || "Espécie não informada"} • ${animal.raca || "Raça não informada"}`;

  const meta = document.createElement("div");

  meta.className = "animal-meta";

  [
    `${animal.id !== undefined ? `ID: ${id}` : "ID não informado"}`,
    `${animal.idade ?? "—"} ano(s)`,
    `Porte ${animal.porte || "—"}`
  ].forEach(value => {

    const item = document.createElement("span");

    item.textContent = value;

    meta.append(item);

  });

  const actions = document.createElement("div");

  actions.className = "card-actions";

  // BOTÃO DETALHES

  const detailButton = document.createElement("button");

  detailButton.type = "button";

  detailButton.textContent = "Ver detalhes";

  detailButton.addEventListener("click", () => showDetails(id));

  // BOTÃO EDITAR

  const editButton = document.createElement("button");

  editButton.type = "button";

  editButton.textContent = "Editar";

  editButton.addEventListener("click", () => startEdit(id));

  // BOTÃO EXCLUIR

  const deleteButton = document.createElement("button");

  deleteButton.type = "button";

  deleteButton.className = "delete";

  deleteButton.textContent = "Excluir";

  deleteButton.addEventListener("click", () => deleteAnimal(id, animal.nome));

  actions.append(detailButton, editButton, deleteButton);

  card.append(top, name, subtitle, meta, actions);

  return card;

}


// LISTAR ANIMAIS - GET

async function loadAnimals() {

  setLoading(true);

  animalList.replaceChildren();

  try {

    const data = await apiRequest("/animais");

    const animals = Array.isArray(data)
      ? data
      : (data?.animais || []);

    document.querySelector("#total-animals").textContent =
      animals.length;

    document.querySelector("#available-animals").textContent =
      animals.filter(animal =>
        String(animal.status || "Disponível")
          .toLowerCase()
          .includes("dispon")
      ).length;

    if (animals.length === 0) {

      const empty = document.createElement("div");

      empty.className = "empty-state";

      empty.textContent =
        "Ainda não há animais cadastrados. Use o formulário para adicionar o primeiro!";

      animalList.append(empty);

      return;

    }

    animals.forEach(animal => {

      animalList.append(createAnimalCard(animal));

    });

  } catch (error) {

    document.querySelector("#total-animals").textContent = "—";

    document.querySelector("#available-animals").textContent = "—";

    const empty = document.createElement("div");

    empty.className = "empty-state";

    empty.textContent = error.message;

    animalList.append(empty);

  } finally {

    setLoading(false);

  }

}


// LIMPAR FORMULÁRIO

function resetForm() {

  form.reset();

  editingId = null;

  formTitle.textContent = "Adicionar animal";

  submitButton.textContent = "Cadastrar animal";

  cancelEditButton.classList.add("hidden");

}


// CAPTURAR DADOS DO FORMULÁRIO

function readFormData() {

  const formData = new FormData(form);

  return {

    nome: String(formData.get("nome")).trim(),

    especie: String(formData.get("especie")).trim(),

    raca: String(formData.get("raca")).trim(),

    idade: Number(formData.get("idade")),

    porte: String(formData.get("porte"))

  };

}


// CADASTRAR E ALTERAR ANIMAL

form.addEventListener("submit", async event => {

  event.preventDefault();

  if (!form.reportValidity()) return;

  const animal = readFormData();

  if (
    !animal.nome ||
    !animal.especie ||
    !animal.raca ||
    !animal.porte ||
    !Number.isInteger(animal.idade) ||
    animal.idade < 0
  ) {

    showMessage(
      "Preencha todos os campos corretamente.",
      "error"
    );

    return;

  }

  submitButton.disabled = true;

  try {

    if (editingId === null) {

      // POST - CADASTRAR

      await apiRequest("/animais", {

        method: "POST",

        body: JSON.stringify(animal)

      });

      showMessage("Animal cadastrado com sucesso!");

    } else {

      // PUT - ALTERAR

      await apiRequest(
        `/animais/${encodeURIComponent(editingId)}`,
        {

          method: "PUT",

          body: JSON.stringify(animal)

        }
      );

      showMessage(
        "Dados do animal atualizados com sucesso!"
      );

    }

    resetForm();

    await loadAnimals();

  } catch (error) {

    showMessage(error.message, "error");

  } finally {

    submitButton.disabled = false;

  }

});


// EDITAR ANIMAL

async function startEdit(id) {

  try {

    const animal = await apiRequest(
      `/animais/${encodeURIComponent(id)}`
    );

    editingId = id;

    form.elements.nome.value = animal.nome ?? "";

    form.elements.especie.value = animal.especie ?? "";

    form.elements.raca.value = animal.raca ?? "";

    form.elements.idade.value = animal.idade ?? "";

    form.elements.porte.value = animal.porte ?? "";

    formTitle.textContent =
      `Editar ${animal.nome || "animal"}`;

    submitButton.textContent = "Salvar alterações";

    cancelEditButton.classList.remove("hidden");

    form.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    form.elements.nome.focus();

  } catch (error) {

    showMessage(error.message, "error");

  }

}


// CONSULTAR ANIMAL INDIVIDUAL

async function showDetails(id) {

  try {

    const animal = await apiRequest(
      `/animais/${encodeURIComponent(id)}`
    );

    detailsContainer.replaceChildren();

    const fields = [

      ["ID", getAnimalId(animal)],

      ["Nome", animal.nome],

      ["Espécie", animal.especie],

      ["Raça", animal.raca],

      [
        "Idade",
        animal.idade !== undefined
          ? `${animal.idade} ano(s)`
          : "—"
      ],

      ["Porte", animal.porte],

      ["Status", animal.status || "Disponível"]

    ];

    fields.forEach(([label, value]) => {

      const row = document.createElement("div");

      row.className = "detail-row";

      const key = document.createElement("span");

      key.textContent = label;

      const content = document.createElement("strong");

      content.textContent = value ?? "—";

      row.append(key, content);

      detailsContainer.append(row);

    });

    detailsDialog.showModal();

  } catch (error) {

    showMessage(error.message, "error");

  }

}


// EXCLUIR ANIMAL - DELETE

async function deleteAnimal(id, name) {

  const confirmed = window.confirm(
    `Tem certeza de que deseja excluir ${name || "este animal"}?`
  );

  if (!confirmed) return;

  try {

    await apiRequest(
      `/animais/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );

    if (editingId === id) {
      resetForm();
    }

    showMessage("Animal excluído com sucesso!");

    await loadAnimals();

  } catch (error) {

    showMessage(error.message, "error");

  }

}


// BOTÕES DE CONTROLE

cancelEditButton.addEventListener(
  "click",
  resetForm
);

document.querySelector("#refresh-button")
  .addEventListener("click", loadAnimals);

document.querySelector("#close-dialog")
  .addEventListener("click", () => {
    detailsDialog.close();
  });

detailsDialog.addEventListener("click", event => {

  if (event.target === detailsDialog) {
    detailsDialog.close();
  }

});


// CARREGAR OS ANIMAIS AO ABRIR A PÁGINA

loadAnimals();
