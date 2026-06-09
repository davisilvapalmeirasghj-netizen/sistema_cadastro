from classes.pessoa import pessoa
from classes.cliente import cliente
from classes.fornecedor import fornecedor
from classes.produto import produto

pessoas = []
clientes = []
fornecedores = []
produtos = []

while True:

    print('\n=== SISTEMA DE CADASTRO ===')
    print('1 - Cadastrar Pessoa')
    print('2 - Cadastrar Cliente')
    print('3 - Cadastrar Fornecedor')
    print('4 - Cadastrar Produto')
    print('5 - Listar Pessoas')
    print('6 - Listar Clientes')
    print('7 - Listar Fornecedores')
    print('8 - Listar Produtos')
    print('0 - Sair')

    opcao = input('Opção: ')

    if opcao == '1':
        pessoas.append(pessoa.cadastrar())

    elif opcao == '2':
        clientes.append(cliente.cadastrar())

    elif opcao == '3':
        fornecedores.append(fornecedor.cadastrar())

    elif opcao == '4':
        produtos.append(produto.cadastrar())

    elif opcao == '5':
        for pessoa in pessoas:
            pessoa.exibir()

    elif opcao == '6':
        for cliente in clientes:
            cliente.exibir()

    elif opcao == '7':
        for fornecedor in fornecedores:
            fornecedor.exibir()

    elif opcao == '8':
        for produto in produtos:
            produto.exibir()

    elif opcao == '0':
        break

    else:
        print('Opção inválida!')