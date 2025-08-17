# 🎮 Truco Argentino - Aplicación Completa

Una aplicación completa del juego de cartas más popular de Argentina, desarrollada con React, TypeScript y Node.js.

## ✨ Características

- 🎯 **Juego completo de Truco Argentino** con todas las reglas oficiales
- 👥 **Multiplayer en tiempo real** usando Socket.io
- 📱 **PWA (Progressive Web App)** - Instalable en dispositivos móviles
- 🎨 **UI moderna y responsiva** con animaciones fluidas
- 🔐 **Sistema de autenticación** completo
- 📊 **Estadísticas y perfil** de usuario
- 🏆 **Sistema de logros** y ranking
- 🌐 **API REST** completa con Express.js
- 🔒 **Seguridad** con JWT, bcrypt y helmet

## 🚀 Instalación Rápida

### Prerrequisitos
- Node.js 16+ 
- npm 8+
- Git

### 1. Clonar el repositorio
```bash
git clone https://github.com/your-username/truco-argentino-app.git
cd truco-argentino-app
```

### 2. Instalar dependencias del backend
```bash
cd backend
npm install
```

### 3. Instalar dependencias del frontend
```bash
cd ../frontend
npm install
```

### 4. Configurar variables de entorno
```bash
# En backend/.env
JWT_SECRET=tu_clave_secreta_aqui
PORT=3001
NODE_ENV=development

# En frontend/.env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_SOCKET_URL=http://localhost:3001
```

### 5. Ejecutar la aplicación

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

La aplicación estará disponible en:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Socket.io: ws://localhost:3001

## 🎮 Cómo Jugar

### Reglas Básicas
1. **Objetivo**: Ser el primer equipo en llegar a 30 puntos
2. **Jugadores**: 2 equipos de 2-3 jugadores cada uno
3. **Cartas**: Mazo español (40 cartas)

### Puntuación
- **Ganar mano**: 1 punto
- **Truco**: 2 puntos  
- **Retruco**: 3 puntos
- **Vale cuatro**: 4 puntos

### Cartas Especiales
- **Ancho de espadas**: Mayor carta del juego
- **Ancho de bastos**: Segunda mayor carta
- **Siete de espadas**: Tercera mayor carta
- **Siete de oros**: Cuarta mayor carta

## 🏗️ Estructura del Proyecto

```
truco-app/
├── backend/                 # Servidor Node.js
│   ├── routes/             # Rutas de la API
│   ├── services/           # Lógica de negocio
│   ├── server.js           # Servidor principal
│   └── package.json
├── frontend/               # Aplicación React
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── contexts/       # Contextos de React
│   │   ├── pages/          # Páginas de la aplicación
│   │   └── App.tsx         # Componente principal
│   └── package.json
└── README.md
```

## 🔧 Scripts Disponibles

### Backend
```bash
npm run dev      # Desarrollo con nodemon
npm start        # Producción
npm test         # Ejecutar tests
```

### Frontend
```bash
npm start        # Desarrollo
npm run build    # Build de producción
npm run build:prod # Build optimizado para producción
npm test         # Ejecutar tests
npm run analyze  # Analizar bundle
```

## 📱 PWA (Progressive Web App)

La aplicación está configurada como PWA y puede ser instalada en dispositivos móviles:

- **Instalación automática** en Android
- **Agregar a pantalla de inicio** en iOS
- **Funcionamiento offline** básico
- **Notificaciones push** (configurables)

## 🚀 Despliegue

### Build de Producción
```bash
# Frontend
cd frontend
npm run build:prod

# Backend
cd backend
NODE_ENV=production npm start
```

### Variables de Entorno de Producción
```bash
# Backend
NODE_ENV=production
JWT_SECRET=clave_secreta_fuerte
PORT=3001

# Frontend
REACT_APP_API_URL=https://tu-dominio.com/api
REACT_APP_SOCKET_URL=https://tu-dominio.com
```

### Plataformas de Despliegue Recomendadas
- **Frontend**: Vercel, Netlify, GitHub Pages
- **Backend**: Heroku, Railway, DigitalOcean
- **Base de datos**: MongoDB Atlas, PostgreSQL

## 🧪 Testing

```bash
# Frontend
cd frontend
npm test

# Backend
cd backend
npm test
```

## 📊 Monitoreo y Logs

- **Health check**: `/health`
- **Logs**: Console y archivos de log
- **Métricas**: Endpoints de estadísticas

## 🔒 Seguridad

- **JWT** para autenticación
- **bcrypt** para hash de contraseñas
- **helmet** para headers de seguridad
- **rate limiting** para prevenir spam
- **CORS** configurado
- **Validación** de entrada en todos los endpoints

## 🌟 Características Avanzadas

- **Sistema de salas** para partidas privadas
- **Chat en tiempo real** entre jugadores
- **Replay de partidas** (en desarrollo)
- **Torneos** (en desarrollo)
- **Modo offline** vs IA (en desarrollo)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 Agradecimientos

- Comunidad de Truco Argentino
- Contribuidores del proyecto
- Bibliotecas open source utilizadas

## 📞 Soporte

- **Issues**: [GitHub Issues](https://github.com/your-username/truco-argentino-app/issues)
- **Discord**: [Servidor de la comunidad](https://discord.gg/truco-argentino)
- **Email**: soporte@truco-argentino.com

## 🎯 Roadmap

- [ ] Modo offline vs IA
- [ ] Sistema de torneos
- [ ] Replay de partidas
- [ ] Chat de voz
- [ ] Modo espectador
- [ ] Integración con redes sociales
- [ ] App nativa para iOS/Android

---

**¡Disfruta jugando al Truco Argentino! 🎮🇦🇷**
