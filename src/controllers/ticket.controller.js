import { ticketDTO } from "../dto/ticket.dto.js";

export class TicketController {
  constructor(service) { this.service = service; }
  create = async (req, res) => res.status(201).json({ status: "success", payload: ticketDTO(await this.service.create(req.params.eid, req.body.quantity, req.user)) });
  mine = async (req, res) => res.json({ status: "success", payload: (await this.service.listMine(req.user)).map(ticketDTO) });
  byEvent = async (req, res) => res.json({ status: "success", payload: (await this.service.listForEvent(req.params.eid, req.user)).map(ticketDTO) });
  cancel = async (req, res) => res.json({ status: "success", payload: ticketDTO(await this.service.cancel(req.params.tid, req.user)) });
}
