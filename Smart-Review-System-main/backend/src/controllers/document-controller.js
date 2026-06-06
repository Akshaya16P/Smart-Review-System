import { DocumentService } from '../services/document-service.js';
import { ApiResponse } from '../utils/responses/api-response.js';
import { AuditService } from '../services/audit-service.js';

const docService = new DocumentService();

function buildStoredFilePath(file) {
  if (!file) return null;
  return `/uploads/documents/${file.filename}`;
}

/**
 * Document Controller
 * Handles HTTP requests for Document management
 */
export class DocumentController {
  async getDocuments(req, res, next) {
    try {
      const { teamId } = req.query;
      if (!teamId) {
        return ApiResponse.error(res, 'teamId is required', 'MISSING_PARAM', 400);
      }
      const docs = await docService.getTeamDocuments(teamId);
      return ApiResponse.success(res, docs);
    } catch (error) {
      next(error);
    }
  }

  async upload(req, res, next) {
    try {
      const { team_id, name, type, stage, description } = req.body;

      if (!team_id || !name || !type || !stage) {
        return ApiResponse.error(res, 'team_id, name, type and stage are required', 'MISSING_PARAM', 400);
      }

      const storedFilePath = buildStoredFilePath(req.file);
      const docData = {
        team_id,
        name,
        type,
        stage,
        description: description || '',
        uploaded_by: req.user.name,
        file_path: storedFilePath,
        file_name: req.file?.originalname || null,
        mime_type: req.file?.mimetype || null,
        file_size: req.file?.size || null
      };

      const doc = await docService.uploadDocument(docData);
      await AuditService.logEvent({ action: 'DOCUMENT_UPLOAD', userId: req.user.id, entityId: doc._id, entityType: 'Document', details: { name: doc.name } });
      return ApiResponse.success(res, doc, 201);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const doc = await docService.getDocumentDetails(id);
      return ApiResponse.success(res, doc);
    } catch (error) {
      next(error);
    }
  }

  async deleteDocument(req, res, next) {
    try {
      const { id } = req.params;
      const result = await docService.deleteDocument(id);
      await AuditService.logEvent({ action: 'DOCUMENT_DELETE', userId: req.user.id, entityId: id, entityType: 'Document' });
      return ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }
}
