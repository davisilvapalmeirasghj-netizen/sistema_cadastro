from .pessoa import pessoa
from conexao import conectar


class cliente(pessoa):

    def __init__(
        self,
        codigo,
        nome,
        idade_empresa,
        telefone,
        endereco,
        limite_credito
    ):

        super().__init__(
            codigo,
            nome,
            idade_empresa,
            telefone,
            endereco
        )

        self.idade_empresa = idade_empresa
        self.limite_credito = limite_credito

    @classmethod
    def cadastrar(cls):

        codigo = int(input('Código: '))
        nome = input('Nome da Empresa: ')
        idade_empresa = int(input('Idade da Empresa em anos: '))
        telefone = input('Telefone: ')
        endereco = input('Endereço: ')
        limite_credito = float(input('Limite de Crédito: '))

        return cls(
            codigo,
            nome,
            idade_empresa,
            telefone,
            endereco,
            limite_credito
        )

    def salvar(self):
        conexao = conectar()
        cursor = conexao.cursor()

        sql = """
        INSERT INTO cliente (
            codigo,
            nome,
            idade_empresa,
            telefone,
            endereco,
            limite_credito
        )
        VALUES (%s, %s, %s, %s, %s, %s)
        """

        valores = (
            self.codigo,
            self.nome,
            self.idade_empresa,
            self.telefone,
            self.endereco,
            self.limite_credito
        )

        cursor.execute(sql, valores)
        conexao.commit()

        cursor.close()
        conexao.close()

        print("Cliente salvo no banco com sucesso.")

    def exibir(self):

        print(f'Código: {self.codigo}')
        print(f'Nome da Empresa: {self.nome}')
        print(f'Idade da Empresa: {self.idade_empresa} anos')
        print(f'Telefone: {self.telefone}')
        print(f'Endereço: {self.endereco}')
        print(f'Limite de Crédito: R$ {self.limite_credito:.2f}')