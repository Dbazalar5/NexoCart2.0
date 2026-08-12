import nodemailer from "nodemailer";

export function createMailer(config) {
  const configured = Boolean(config.host && config.user && config.pass);
  const transport = configured
    ? nodemailer.createTransport({ host: config.host, port: config.port, secure: config.port === 465, auth: { user: config.user, pass: config.pass } })
    : nodemailer.createTransport({ jsonTransport: true });

  return {
    async sendTicketConfirmation({ to, firstName, event, ticket }) {
      return transport.sendMail({
        from: config.from,
        to,
        subject: `Inscripción confirmada: ${event.title}`,
        text: `Hola ${firstName}. Tu inscripción a ${event.title} fue confirmada. Código: ${ticket.reservationCode}. Cantidad: ${ticket.quantity}.`
      });
    }
  };
}
