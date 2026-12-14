"""
Módulo de persistência em memória.
Responsável por gerenciar os dados de animais e adoções com controle de IDs automáticos.
Esta camada isola o armazenamento, permitindo futura substituição por um banco de dados relacional.
"""
from typing import Dict, List, Optional
from models.animal import Animal
from models.adocao import Adocao


class Database:
    def __init__(self):
        self.animais: Dict[int, Animal] = {}
        self.adocoes: List[Adocao] = []
        self._contador_animal_id: int = 1
        self._contador_adocao_id: int = 1

    def listar_animais(self, status: Optional[str] = None) -> List[Animal]:
        """Retorna todos os animais, opcionalmente filtrados por status."""
        if status:
            return [a for a in self.animais.values() if a.status.lower() == status.lower()]
        return list(self.animais.values())

    def obter_animal_por_id(self, animal_id: int) -> Optional[Animal]:
        """Retorna o animal pelo ID ou None se não existir."""
        return self.animais.get(animal_id)

    def cadastrar_animal(self, animal: Animal) -> Animal:
        """Cadastra um novo animal, atribuindo ID automático e status 'Disponível'."""
        animal.id = self._contador_animal_id
        animal.status = "Disponível"
        self.animais[animal.id] = animal
        self._contador_animal_id += 1
        return animal

    def atualizar_animal(self, animal_id: int, dados_atualizacao: dict) -> Optional[Animal]:
        """Atualiza atributos permitidos do animal (nome, especie, raca, idade, porte)."""
        animal = self.animais.get(animal_id)
        if not animal:
            return None

        for campo, valor in dados_atualizacao.items():
            if valor is not None and hasattr(animal, campo) and campo not in ("id", "status"):
                setattr(animal, campo, valor)
        return animal

    def remover_animal(self, animal_id: int) -> Optional[Animal]:
        """Remove o animal pelo ID e retorna o registro removido ou None."""
        return self.animais.pop(animal_id, None)

    def listar_adocoes(self) -> List[Adocao]:
        """Retorna a lista de todas as adoções cadastradas."""
        return list(self.adocoes)

    def registrar_adocao(self, adocao: Adocao) -> Adocao:
        """Registra uma adoção com ID automático."""
        adocao.id = self._contador_adocao_id
        self.adocoes.append(adocao)
        self._contador_adocao_id += 1
        return adocao

    def limpar_dados(self):
        """Reinicia os dados em memória (útil para suíte de testes)."""
        self.animais.clear()
        self.adocoes.clear()
        self._contador_animal_id = 1
        self._contador_adocao_id = 1


# Instância única compartilhada pela aplicação
db = Database()

