# 📊 Marketing Analytics SaaS

Um sistema completo de análise de marketing digital que permite gerenciar campanhas, acompanhar gastos e receitas, e visualizar métricas de performance em tempo real.

## 🚀 Como Colocar Online

### **Opção 1: GitHub Pages (Recomendado)**
1. Crie uma conta no [GitHub](https://github.com)
2. Crie um novo repositório
3. Faça upload dos arquivos (`index.html`, `app.js`, `README.md`)
4. Vá em Settings > Pages
5. Selecione "Deploy from a branch" > "main"
6. Seu site estará disponível em: `https://seuusuario.github.io/nome-do-repositorio`

### **Opção 2: Netlify (Super Fácil)**
1. Acesse [Netlify](https://netlify.com)
2. Arraste a pasta do projeto para o site
3. Pronto! URL automática gerada

### **Opção 3: Vercel**
1. Acesse [Vercel](https://vercel.com)
2. Conecte com GitHub
3. Selecione o repositório
4. Deploy automático

### **Opção 4: Firebase Hosting**
1. Instale Firebase CLI: `npm install -g firebase-tools`
2. `firebase login`
3. `firebase init hosting`
4. `firebase deploy`

## 🚀 Funcionalidades

### 1. **Sistema de Login/Conta**
- Autenticação de usuários
- Dados salvos individualmente por conta
- Interface responsiva e moderna

### 2. **Inserção de Dados Diários**
- **Campos obrigatórios:**
  - Data
  - Plataforma (Meta Ads, TikTok Ads, Google Ads, Outra)
  - Valor gasto
- **Campos opcionais:**
  - Receita obtida
  - Nome da campanha

### 3. **Dashboard Completo**
- **Resumo do mês atual:**
  - Gasto total
  - Receita total
  - Lucro/Prejuízo
  - ROI (Return on Investment)
  - ROAS (Return on Ad Spend)

- **Visualizações:**
  - Gráfico de barras: Gasto vs Receita (últimos 30 dias)
  - Gráfico de linha: Evolução diária do lucro/prejuízo
  - Performance por plataforma

### 4. **Relatórios Exportáveis**
- Exportação em CSV com todos os registros
- Relatório mensal detalhado em formato texto
- Inclui métricas por plataforma e dados diários

## 🧮 Fórmulas Automáticas

O sistema calcula automaticamente:

- **Lucro/Prejuízo:** `Receita - Gasto`
- **ROI (%):** `((Receita - Gasto) ÷ Gasto) × 100`
- **ROAS:** `Receita ÷ Gasto`

## 🛠️ Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3 (Tailwind CSS), JavaScript (ES6+)
- **Gráficos:** Chart.js
- **Ícones:** Font Awesome
- **Armazenamento:** LocalStorage (para demonstração)

## 📁 Estrutura do Projeto

```
marketing-saas/
├── index.html          # Interface principal
├── app.js             # Lógica da aplicação
├── README.md          # Documentação
└── .gitignore         # Arquivos ignorados pelo Git
```

## 🚀 Como Usar Localmente

1. **Abra o arquivo `index.html`** em seu navegador
2. **Clique em "Começar Agora"** ou "Login"
3. **Digite qualquer email e senha** (sistema de demonstração)
4. **Insira dados diários** de suas campanhas
5. **Visualize o dashboard** com métricas em tempo real
6. **Exporte relatórios** conforme necessário

## 📊 Exemplo de Uso

### Inserindo Dados:
- **Data:** 15/12/2024
- **Plataforma:** Meta Ads
- **Valor Gasto:** R$ 500,00
- **Receita:** R$ 1.200,00
- **Campanha:** Black Friday 2024

### Resultado Automático:
- **Lucro:** R$ 700,00
- **ROI:** 140%
- **ROAS:** 2,4x

## 🎯 Benefícios

- **Simplicidade:** Interface intuitiva e fácil de usar
- **Automação:** Cálculos automáticos de métricas importantes
- **Visualização:** Gráficos claros e informativos
- **Relatórios:** Exportação fácil para análise externa
- **Responsivo:** Funciona em desktop e mobile

## 🔮 Próximas Funcionalidades

- [ ] Integração com APIs de plataformas de anúncios
- [ ] Alertas de performance
- [ ] Comparação entre períodos
- [ ] Análise de tendências
- [ ] Backup na nuvem
- [ ] Múltiplos usuários por conta

## 📝 Licença

Este projeto é de código aberto e pode ser usado livremente para fins educacionais e comerciais.

---

**Desenvolvido com ❤️ para otimizar campanhas de marketing digital**
