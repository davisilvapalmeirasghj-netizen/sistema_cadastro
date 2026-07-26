import mysql.connector
import os

def conectar():
    return mysql.connector.connect(
        host=os.environ["MYSQL_HOST"],
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"]
    )


if __name__ == "__main__":
    try:
        conexao = conectar()

        if conexao.is_connected():
            print("Conexão realizada com sucesso!")

        conexao.close()

    except mysql.connector.Error as erro:
        print(f"Erro ao conectar ao banco: {erro}")
