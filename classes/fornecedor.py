from .pessoa import pessoa
from conexao import conectar


class fornecedor(pessoa):

    def __init__(
        self,
        codigo,
        nome,
        telefone,
        endereco,
        cnpj,
        produto_fornecido
    ):

        super().__init__(
            codigo,
            nome,
            0,
            telefone,
            endereco
        )

        self.cnpj = cnpj
        self.produto_fornecido = produto_fornecido

    @classmethod
    def cadastrar(cls):

        codigo = int(input('Código: '))
        nome = input('Nome do Fornecedor: ')
        telefone = input('Telefone: ')
        endereco = input('Endereço: ')
        cnpj = input('CNPJ: ')
        produto_fornecido = input('Produto Fornecido: ')

        return cls(
            codigo,
            nome,
            telefone,
            endereco,
            cnpj,
            produto_fornecido
        )

    def salvar(self):
        conexao = conectar()
        cursor = conexao.cursor()

        sql = """
        INSERT INTO fornecedor (
            codigo,
            nome,
            telefone,
            endereco,
            cnpj,
            produto_fornecido
        )
        VALUES (%s, %s, %s, %s, %s, %s)
        """

        valores = (
            self.codigo,
            self.nome,
            self.telefone,
            self.endereco,
            self.cnpj,
            self.produto_fornecido
        )

        cursor.execute(sql, valores)
        conexao.commit()

        cursor.close()
        conexao.close()

        print("Fornecedor salvo no banco com sucesso.")

    def exibir(self):

        print(f'Código: {self.codigo}')
        print(f'Nome do Fornecedor: {self.nome}')
        print(f'Telefone: {self.telefone}')
        print(f'Endereço: {self.endereco}')
        print(f'CNPJ: {self.cnpj}')
        print(f'Produto Fornecido: {self.produto_fornecido}')