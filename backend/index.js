require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const connectDB = require('./src/config/db');
const { createApp } = require('./src/app');
const { iniciarSubscriberTelemetria } = require('./src/mqtt/telemetriaSubscriber');

connectDB();

const app = createApp();

function iniciarMqtt() {
    const subscriber = iniciarSubscriberTelemetria();
    return subscriber;
}

const PORT = process.env.PORT;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    iniciarMqtt();
});

module.exports = { iniciarMqtt, app };