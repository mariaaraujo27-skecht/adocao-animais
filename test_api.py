"""
Script de testes automatizados para a API de Adoção de Animais.
Executa verificações em todos os endpoints e valida as regras de negócio.
"""
import sys
import os

# Adiciona o diretório app ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "app"))

from fastapi.testclient import TestClient
from main import app
from database import db

client = TestClient(app)

def testar_fluxo_completo():
    print("Iniciando testes da API de Adoção de Animais...\n")
    db.limpar_dados()

    # 1. Endpoint raiz
    res = client.get("/")
    assert res.status_code == 200, f"Erro status: {res.status_code}"
    print(" [1/9] GET / - Status da API: OK")

    # 2. Listagem inicial vazia
    res = client.get("/animais")
    assert res.status_code == 200
    assert res.json() == []
    print(" [2/9] GET /animais (vazio): OK")

    # 3. Cadastro de animal (POST /animais)
    payload_rex = {
        "nome": "Rex",
        "especie": "Cachorro",
        "raca": "Caramelo",
        "idade": 3,
        "porte": "Médio"
    }
    res = client.post("/animais", json=payload_rex)
    assert res.status_code == 201, f"Esperado 201, obtido {res.status_code}"
    animal = res.json()
    assert animal["id"] == 1
    assert animal["nome"] == "Rex"
    assert animal["status"] == "Disponível"
    print(f" [3/9] POST /animais (Animal ID 1 criado, status '{animal['status']}'): OK")

    # 4. Consulta de animal por ID (GET /animais/{id})
    res = client.get("/animais/1")
    assert res.status_code == 200
    assert res.json()["id"] == 1

    # Consulta inexistente (deve retornar 404)
    res_404 = client.get("/animais/999")
    assert res_404.status_code == 404
    print(" [4/9] GET /animais/{id} e 404 para ID inexistente: OK")

    # 5. Atualização de animal (PUT /animais/{id})
    res = client.put("/animais/1", json={"idade": 4, "porte": "Grande"})
    assert res.status_code == 200
    assert res.json()["idade"] == 4
    assert res.json()["porte"] == "Grande"
    assert res.json()["status"] == "Disponível"

    # Atualização inexistente (deve retornar 404)
    res_up_404 = client.put("/animais/999", json={"idade": 5})
    assert res_up_404.status_code == 404
    print(" [5/9] PUT /animais/{id} e 404 para ID inexistente: OK")

    # 6. Adoção de animal inexistente (POST /adocoes com ID 999 -> deve retornar 404)
    res_adocao_inexistente = client.post("/adocoes", json={
        "nome_adotante": "Carlos Lima",
        "telefone": "(83) 98888-7777",
        "email": "carlos@email.com",
        "id_animal": 999
    })
    assert res_adocao_inexistente.status_code == 404
    print(" [6/9] POST /adocoes com animal inexistente retornou 404: OK")

    # 7. Registrar adoção válida (POST /adocoes)
    payload_adocao = {
        "nome_adotante": "Maria Silva",
        "telefone": "(83) 99999-9999",
        "email": "maria@email.com",
        "id_animal": 1
    }
    res_adocao = client.post("/adocoes", json=payload_adocao)
    assert res_adocao.status_code == 201
    assert res_adocao.json() == {"mensagem": "Adoção registrada com sucesso."}

    # Verificar se status mudou para 'Adotado'
    res_animal_pos_adocao = client.get("/animais/1")
    assert res_animal_pos_adocao.json()["status"] == "Adotado"
    print(" [7/9] POST /adocoes e atualização de status para 'Adotado': OK")

    # 8. Impedir adoção duplicada (POST /adocoes no mesmo animal -> deve retornar 400)
    res_segunda_adocao = client.post("/adocoes", json={
        "nome_adotante": "João Santos",
        "telefone": "(83) 97777-6666",
        "email": "joao@email.com",
        "id_animal": 1
    })
    assert res_segunda_adocao.status_code == 400
    print(" [8/9] POST /adocoes em animal já adotado retornou 400 (RN01/RN02): OK")

    # 9. Listagem de adoções e remoção de animal
    res_lista_adocoes = client.get("/adocoes")
    assert res_lista_adocoes.status_code == 200
    assert len(res_lista_adocoes.json()) == 1

    res_del_404 = client.delete("/animais/999")
    assert res_del_404.status_code == 404

    res_del = client.delete("/animais/1")
    assert res_del.status_code == 200

    res_pos_del = client.get("/animais/1")
    assert res_pos_del.status_code == 404
    print(" [9/9] GET /adocoes e DELETE /animais/{id} com 404: OK")

    print("\n Sucesso total: Todos os requisitos e regras de negócio foram validados!")


if __name__ == "__main__":
    testar_fluxo_completo()

