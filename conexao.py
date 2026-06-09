import mysql.connector

def conectar():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="sistema_cadastro"
    )


if __name__ == "__main__":
    try:
        conexao = conectar()

        if conexao.is_connected():
            print("Conexão realizada com sucesso!")

        conexao.close()

    except mysql.connector.Error as erro:
        print(f"Erro ao conectar ao banco: {erro}")