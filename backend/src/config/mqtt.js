const MQTT_BROKER = process.env.MQTT_BROKER || 'localhost';
const MQTT_PORT = Number(process.env.MQTT_PORT || 1883);
const usarTls = process.env.MQTT_PROTOCOL === 'mqtts' || MQTT_PORT === 8883;
const protocolo = usarTls ? 'mqtts' : 'mqtt';

module.exports = {
    BROKER_URL: `${protocolo}://${MQTT_BROKER}:${MQTT_PORT}`,
    // Árvore de tópicos assinada pelo backend. Ex.: dsm/prod/app/interacao/tela
    TOPICO_TELEMETRIA: process.env.MQTT_TOPICO || 'dsm/#',
    opcoesConexao() {
        const opcoes = {
            username: process.env.MQTT_USER || 'dsm-mosquitto',
            password: process.env.MQTT_PASSWORD || '12345',
            reconnectPeriod: 2000,
        };

        if (usarTls) {
            opcoes.protocol = 'mqtts';
            opcoes.rejectUnauthorized = process.env.MQTT_REJECT_UNAUTHORIZED !== 'false';
        }

        return opcoes;
    },
};