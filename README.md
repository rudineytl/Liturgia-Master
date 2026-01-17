
# ✝️ Liturgia Master

Sistema elegante e moderno para padres e ministros organizarem o repertório de missas com base na liturgia diária da CNBB.

## 🚀 Como subir para o GitHub e Vercel

1. **GitHub**:
   - Crie um novo repositório no seu GitHub chamado `liturgia-master`.
   - Inicialize o git localmente: `git init`.
   - Adicione os arquivos: `git add .`.
   - Faça o commit: `git commit -m "Initial commit"`.
   - Conecte ao seu repositório: `git remote add origin https://github.com/SEU_USUARIO/liturgia-master.git`.
   - Envie os arquivos: `git push -u origin main`.

2. **Vercel**:
   - Faça login na [Vercel](https://vercel.com).
   - Clique em **"Add New" > "Project"**.
   - Importe o repositório `liturgia-master`.
   - Em **Environment Variables**, adicione as seguintes chaves:
     - `API_KEY`: Sua chave do Google Gemini (obtenha em [ai.google.dev](https://ai.google.dev)).
     - `SUPABASE_URL`: A URL do seu projeto Supabase.
     - `SUPABASE_ANON_KEY`: A chave anônima (anon/public) do seu Supabase.
   - Clique em **Deploy**.

## 🛠 Funcionalidades
- ✨ Sincronização inteligente com Liturgia Diária (Gemini AI).
- 📚 Biblioteca de orações personalizada por tempo litúrgico.
- 📱 Modo Leitor adaptável com controle de tamanho de fonte e tema.
- 💾 Exportação Offline para HTML.
- ☁️ Sincronização em nuvem via Supabase.

---
Desenvolvido para facilitar o serviço do altar.
