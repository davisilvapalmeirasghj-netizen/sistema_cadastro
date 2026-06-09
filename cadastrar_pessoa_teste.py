from conexao import conectar

conexao = conectar()
cursor = conexao.cursor()

nome = "Antônio de Jesus"
idade = 30
email = "antonio@email.com"

sql = """
INSERT INTO pessoas (nome, idade, email)
VALUES (%s, %s, %s)
"""

valores = (nome, idade, email)

cursor.execute(sql, valores)
conexao.commit()

cursor.close()
conexao.close()

print("Pessoa cadastrada com sucesso.")