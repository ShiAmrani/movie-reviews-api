import { Request, Response } from 'express';
import { getAuthUser } from '../middlewares/auth.middleware';
import * as authService from '../services/auth.service';
import * as userService from '../services/user.service';

export async function register(req: Request, res: Response) {
  res.status(201).json(await authService.register(req.body));
}

export async function login(req: Request, res: Response) {
  res.json(await authService.login(req.body));
}

export async function me(_req: Request, res: Response) {
  res.json(await userService.getUserById(getAuthUser(res).id));
}
