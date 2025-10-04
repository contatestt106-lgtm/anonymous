# Anonymous - Sistema de Mensagens Anônimas

Um sistema web completo para envio e recebimento de mensagens anônimas, desenvolvido com HTML5, CSS3, JavaScript puro e Firebase.

## 🚀 Características

- **100% Anônimo**: Mensagens completamente anônimas e seguras
- **Tempo Real**: Recebimento instantâneo de mensagens
- **Sistema de Créditos**: Monetização integrada com Mercado Pago
- **Design Responsivo**: Funciona perfeitamente em todos os dispositivos
- **PWA Ready**: Instalável como aplicativo
- **Painel Admin**: Gerenciamento completo do sistema

## 🎨 Design

- **Cores**: Preto (#000000) e Dourado (#FFD700)
- **Fonte**: Segoe UI, sans-serif
- **Layout**: Responsivo, max-width 600px
- **Animações**: Suaves e elegantes
- **Tema**: Elegante e profissional

## 🔧 Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Backend**: Firebase (Auth, Firestore)
- **Pagamentos**: Mercado Pago
- **PWA**: Service Worker, Manifest
- **Hospedagem**: GitHub Pages Ready

## 📁 Estrutura de Arquivos

```
anonymous-system/
├── index.html              # Página inicial
├── register.html           # Cadastro de usuários
├── login.html             # Login de usuários
├── dashboard.html         # Painel do usuário
├── mensagens.html         # Envio de mensagens
├── admin.html             # Painel administrativo
├── styles.css             # Estilos principais
├── admin-styles.css       # Estilos do admin
├── script.js              # JavaScript principal
├── admin-script.js        # JavaScript do admin
├── firebase-config.js     # Configuração Firebase
├── firebase-functions.js  # Funções do Firebase
├── manifest.json          # Manifest PWA
└── README.md              # Este arquivo
```

## 🔥 Configuração Firebase

O projeto está configurado para usar o Firebase com as seguintes credenciais:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDKB2ip_7s1UN2Cj1lu1hkp0WoLBpRdq8I",
    authDomain: "anonymous-707e4.firebaseapp.com",
    projectId: "anonymous-707e4",
    storageBucket: "anonymous-707e4.firebasestorage.app",
    messagingSenderId: "998622563951",
    appId: "1:998622563951:web:56c413dc8dd21d8e1c479a",
    measurementId: "G-0J6NKPSPV3"
};
```

## 📊 Estrutura do Banco de Dados

### Coleção `users`
```javascript
{
    username: string,        // Nome de usuário único
    displayName: string,     // Nome para exibição
    email: string,          // Email do usuário
    credits: number,        // Créditos disponíveis
    createdAt: timestamp,   // Data de criação
    lastLogin: timestamp,   // Último login
    status: string          // 'active' ou 'banned'
}
```

### Coleção `messages`
```javascript
{
    targetUserId: string,    // ID do usuário destinatário
    targetUsername: string,  // Username do destinatário
    message: string,        // Conteúdo da mensagem
    timestamp: timestamp,   // Data/hora do envio
    revealed: boolean,      // Se as pistas foram reveladas
    read: boolean,          // Se foi lida
    clues: {
        timeClue: string,    // Pista de horário
        deviceClue: string,  // Pista de dispositivo
        locationClue: string // Pista de localização
    }
}
```

## 💰 Sistema de Créditos

### Planos Mercado Pago
- **Plano 1**: 50 créditos - R$ 9,90
- **Plano 2**: 120 créditos - R$ 19,90 (Mais Popular)
- **Plano 3**: 250 créditos - R$ 34,90
- **Plano 4**: 500 créditos - R$ 59,90
- **Plano 5**: 1000 créditos - R$ 99,90

### Uso de Créditos
- **Revelar Pistas**: 5 créditos por mensagem
- **Créditos Iniciais**: 10 créditos ao se cadastrar

## 🔐 Painel Administrativo

### Credenciais de Acesso
- **Usuário**: admin
- **Senha**: admin123

### Funcionalidades Admin
- Dashboard com estatísticas em tempo real
- Gerenciamento de usuários
- Visualização de todas as mensagens
- Adicionar/remover créditos
- Banir/desbanir usuários
- Relatórios e analytics

## 🚀 Deploy no GitHub Pages

### 1. Preparação
```bash
# Clone ou faça upload dos arquivos para seu repositório
git add .
git commit -m "Deploy Anonymous System"
git push origin main
```

### 2. Configuração GitHub Pages
1. Vá para Settings > Pages no seu repositório
2. Selecione "Deploy from a branch"
3. Escolha "main" branch
4. Pasta: / (root)
5. Clique em "Save"

### 3. Configuração de Domínio (Opcional)
```
# No arquivo CNAME (se usar domínio customizado)
seudominio.com
```

### 4. HTTPS
O GitHub Pages fornece HTTPS automaticamente para domínios .github.io

## 📱 PWA (Progressive Web App)

O sistema é uma PWA completa com:
- **Manifest.json**: Configuração de instalação
- **Service Worker**: Cache offline (implementar se necessário)
- **Ícones**: Gerados automaticamente
- **Instalável**: Pode ser instalado como app

## 🔧 Funcionalidades Principais

### Para Usuários
1. **Cadastro/Login**: Sistema completo de autenticação
2. **Dashboard**: Visualização de mensagens e estatísticas
3. **Link Único**: Compartilhamento para receber mensagens
4. **Revelar Pistas**: Sistema de créditos para pistas
5. **Comprar Créditos**: Integração com Mercado Pago

### Para Administradores
1. **Login Admin**: Acesso seguro ao painel
2. **Estatísticas**: Métricas em tempo real
3. **Gerenciar Usuários**: CRUD completo
4. **Gerenciar Mensagens**: Visualização e moderação
5. **Sistema de Créditos**: Adicionar/remover créditos

## 🎯 Recursos Técnicos

### Performance
- **CSS Otimizado**: Minificado e responsivo
- **JavaScript Modular**: Código organizado e eficiente
- **Firebase Offline**: Persistência local
- **Lazy Loading**: Carregamento sob demanda

### Segurança
- **Firebase Security Rules**: Proteção de dados
- **Validação Client-Side**: Validação em tempo real
- **Sanitização**: Proteção contra XSS
- **HTTPS**: Comunicação segura

### UX/UI
- **Design Responsivo**: Mobile-first
- **Animações Suaves**: Micro-interações
- **Loading States**: Feedback visual
- **Error Handling**: Tratamento de erros elegante

## 🐛 Solução de Problemas

### Firebase não carrega
1. Verifique a conexão com internet
2. Confirme as credenciais do Firebase
3. Verifique o console do navegador

### Mensagens não aparecem
1. Verifique se o usuário está logado
2. Confirme as regras de segurança do Firestore
3. Verifique a estrutura do banco de dados

### Admin não funciona
1. Confirme as credenciais (admin/admin123)
2. Verifique se o Firebase está inicializado
3. Confirme as permissões de leitura

## 📞 Suporte

Para suporte técnico ou dúvidas:
1. Verifique este README primeiro
2. Consulte a documentação do Firebase
3. Verifique o console do navegador para erros

## 📄 Licença

Este projeto é fornecido como está, para uso educacional e comercial.

## 🎉 Créditos

Desenvolvido com ❤️ usando tecnologias modernas da web.

---

**Anonymous System** - Mensagens anônimas de forma segura e elegante.
