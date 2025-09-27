import sys
import os


# Adiciona o diretório raiz ao path para importar o app
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
sys.path.append(parent_dir)


from flask import Flask, render_template, request, jsonify
import requests


# Tenta carregar dotenv apenas se disponível (para desenvolvimento local)
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    # No Vercel, dotenv pode não estar disponível, mas as variáveis de ambiente são carregadas automaticamente
    pass


# Inicializa a aplicação Flask com caminhos absolutos
app = Flask(__name__, 
            template_folder=os.path.join(parent_dir, 'templates'),
            static_folder=os.path.join(parent_dir, 'static'))


# Rota principal que exibe a página inicial (index.html)
@app.route('/')
def index():
    return render_template('index.html')


# Rota/API para buscar as sugestões. Será chamada pelo JavaScript.
@app.route('/suggest')
def suggest():
    # Pega o parâmetro 'q' da URL (ex: /suggest?q=gesseiro)
    palavra_chave = request.args.get('q', '')


    if not palavra_chave:
        # Retorna um erro em formato JSON se nenhuma palavra-chave for fornecida
        return jsonify({'error': 'Nenhuma palavra-chave fornecida'}), 400


    # A mesma lógica do script anterior
    url = f"http://suggestqueries.google.com/complete/search?client=firefox&q={palavra_chave}"


    try:
        response = requests.get(url, timeout=5) # Adicionado timeout por segurança
        response.raise_for_status() # Lança erro se a requisição falhar
        
        dados = response.json()
        sugestoes = dados[1]
        
        # Retorna as sugestões em formato JSON
        return jsonify({'suggestions': sugestoes})


    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'Erro de conexão: {e}'}), 500
    except Exception as e:
        return jsonify({'error': f'Ocorreu um erro inesperado: {e}'}), 500


# Para compatibilidade com Vercel - o app Flask é exportado diretamente
# O Vercel detecta automaticamente a aplicação Flask


# Para desenvolvimento local
if __name__ == '__main__':
    app.run(debug=True)
