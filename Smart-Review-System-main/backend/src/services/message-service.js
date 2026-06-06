import { MessageRepository } from '../repositories/message-repository.js';
import { TeamRepository } from '../repositories/team-repository.js';
import { NotificationService } from './notification-service.js';
import { socketService } from '../socket/socket-service.js';

const messageRepo = new MessageRepository();
const teamRepo = new TeamRepository();
const notificationService = new NotificationService();

function normalizeMemberId(member) {
    return member?._id || member?.id || member;
}

/**
 * Message Service
 * Orchestrates team communications and notifications.
 * Removed global variable dependencies and optimized data flow.
 */
export class MessageService {
    async getTeamMessages(teamId) {
        return await messageRepo.findByTeam(teamId);
    }

    async sendMessage({ teamId, senderId, message, channel = 'team' }) {
        const team = await teamRepo.findById(teamId);
        if (!team) {
            const error = new Error('Team not found');
            error.statusCode = 404;
            error.code = 'TEAM_NOT_FOUND';
            throw error;
        }

        const createdMessage = await messageRepo.create({
            teamId: teamId,
            sender: senderId,
            text: message,
            channel,
        });

        // Populate sender for real-time UI consistency
        const populatedMessages = await messageRepo.findRecentByTeam(teamId, 1);
        const savedMessage = populatedMessages[0] || createdMessage;

        // Synchronize via SocketService
        socketService.emitToTeam(teamId, 'chat:message', savedMessage);

        const notificationTargets = [team.guide_id, ...(team.members || [])]
            .map(normalizeMemberId)
            .filter(Boolean)
            .map(String)
            .filter((id) => String(id) !== String(senderId));

        await Promise.all(notificationTargets.map(async (targetUserId) => {
            const notification = await notificationService.sendNotification({
                user_id: targetUserId,
                message: `New transmission in Team Workspace`,
                type: 'info',
                link: `/student/messages`,
                related_id: savedMessage._id,
            });
            
            socketService.emitToUser(targetUserId, 'notification:new', notification);
        }));

        return savedMessage;
    }
}
