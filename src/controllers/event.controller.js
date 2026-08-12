import { eventDTO } from "../dto/event.dto.js";

export class EventController {
  constructor(service) { this.service = service; }
  create = async (req, res) => res.status(201).json({ status: "success", payload: eventDTO(await this.service.create(req.body, req.user)) });
  list = async (req, res) => {
    const result = await this.service.list(req.query);
    res.json({ status: "success", data: result.data.map(eventDTO), page: result.page, limit: result.limit, total: result.total, totalPages: result.totalPages });
  };
  getOne = async (req, res) => res.json({ status: "success", payload: eventDTO(await this.service.getById(req.params.id)) });
  update = async (req, res) => res.json({ status: "success", payload: eventDTO(await this.service.update(req.params.id, req.body, req.user)) });
  changeStatus = async (req, res) => res.json({ status: "success", payload: eventDTO(await this.service.changeStatus(req.params.id, req.body.status, req.user)) });
}
