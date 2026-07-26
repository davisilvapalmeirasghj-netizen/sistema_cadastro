class produto:

    def __init__(
        self,
        codigo,
        descricao,
        valor,
        quantidade
    ):
        self.codigo = codigo
        self.descricao = descricao
        self.valor = valor
        self.quantidade = quantidade

    @classmethod
    def cadastrar(cls):

        codigo = int(input('Código: '))
        descricao = input('Descrição: ')
        valor = float(input('Valor: '))
        quantidade = int(input('Quantidade: '))

        return cls(
            codigo,
            descricao,
            valor,
            quantidade
        )

    def exibir(self):

        print(f'Código: {self.codigo}')
        print(f'Descrição: {self.descricao}')
        print(f'Valor: R$ {self.valor:.2f}')
        print(f'Quantidade: {self.quantidade}')