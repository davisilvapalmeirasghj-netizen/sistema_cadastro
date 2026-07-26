class pessoa:

    def __init__(
        self,
        codigo,
        nome,
        idade,
        telefone,
        endereco
    ):
        self.codigo = codigo
        self.nome = nome
        self.idade = idade
        self.telefone = telefone
        self.endereco = endereco

    @classmethod
    def cadastrar(cls):

        codigo = int(input('Código: '))
        nome = input('Nome: ')
        idade = int(input('Idade: '))
        telefone = input('Telefone: ')
        endereco = input('Endereço: ')

        return cls(
            codigo,
            nome,
            idade,
            telefone,
            endereco
        )

    def exibir(self):

        print(f'Código: {self.codigo}')
        print(f'Nome: {self.nome}')
        print(f'Idade: {self.idade}')
        print(f'Telefone: {self.telefone}')
        print(f'Endereço: {self.endereco}')