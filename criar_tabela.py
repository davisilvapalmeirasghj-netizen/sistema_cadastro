from conexao import conectar

conexao = conectar()
cursor = conexao.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS pessoas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    idade INT,
    email VARCHAR(100)
)
""")

conexao.commit()

cursor.close()
conexao.close()

print("Tabela pessoas criada/verificada com sucesso.")