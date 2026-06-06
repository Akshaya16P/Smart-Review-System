import { MessageService } from '../services/message-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';

const messageService = new MessageService();

export class MessageController {
    async getByTeam(req, res, next) {
        try {
            const { teamId } = req.query;
            if (!teamId) {
                return ApiResponse.error(res, 'teamId is required', 'MISSING_PARAM', 400);
            }

            const messages = await messageService.getTeamMessages(teamId);
            return ApiResponse.success(res, messages);
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const { teamId, text, channel = 'team' } = req.body;

            if (!teamId || !text?.trim()) {
                return ApiResponse.error(res, 'teamId and text are required', 'MISSING_PARAM', 400);
            }

            const created = await messageService.sendMessage({
                teamId,
                senderId: req.user.id,
                message: text.trim(),
                channel,
            });

            return ApiResponse.success(res, created, 201);
        } catch (error) {
            next(error);
        }
    }
}
