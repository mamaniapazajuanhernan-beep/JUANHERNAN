# ERP Didático Interconectado

Este é um sistema ERP simples, funcional e totalmente responsivo, desenvolvido com o objetivo didático de demonstrar a integração entre múltiplos módulos e persistência de dados em nuvem.

O projeto foi construído utilizando a ferramenta **iStudio IA** e está integrado ao **Supabase** para o armazenamento e consulta de dados em tempo real.

## 📱 Módulos do Sistema

O sistema é dividido em 3 módulos principais que compartilham informações entre si de forma dinâmica:

1. **Produtos e Estoque**
   * Cadastro manual de produtos (Nome, Preço e Quantidade).
   * Edição e exclusão de itens cadastrados.
   * Visualização em tempo real da quantidade atual disponível no estoque.

2. **Vendas**
   * Registro manual de vendas de produtos cadastrados.
   * Seleção da quantidade vendida com cálculo automático do valor total da venda.
   * Atualização automática do estoque (redução da quantidade) ao confirmar a venda.

3. **Dashboard de Resultados**
   * Exibição do total de itens consolidados no estoque.
   * Exibição do valor total faturado com as vendas.
   * Relatório simples e descritivo das vendas já realizadas.

## 🗄️ Banco de Dados

A persistência de dados foi implementada utilizando a biblioteca oficial do **Supabase**. Nenhuma informação fictícia é gerada; todos os dados são gravados e consultados de forma real através das tabelas interconectadas no banco de dados.

## 🛠️ Como Configurar o Projeto

Para que o sistema funcione corretamente com o seu banco de dados, você precisa configurar as variáveis de ambiente do Supabase no código:

1. Crie um projeto no [Supabase](https://supabase.com).
2. Crie as tabelas necessárias (`produtos` e `vendas`) com os campos descritos nos módulos.
3. Substitua as credenciais de conexão no seu arquivo de configuração do projeto:
   * `SUPABASE_URL`
   * `SUPABASE_KEY`
