import { DocumentRepository } from '../repositories/document-repository.js';
import { unlink } from 'fs/promises';
import { join } from 'path';

const docRepo = new DocumentRepository();

function resolveStoredPath(storedPath) {
  if (!storedPath) return null;
  return storedPath.startsWith('/') ? join(process.cwd(), storedPath.slice(1)) : join(process.cwd(), storedPath);
}

/**
 * Document Service
 * Business logic layer for Document management
 */
export class DocumentService {
  async getTeamDocuments(teamId) {
    try {
      return await docRepo.findByTeam(teamId);
    } catch (error) {
      throw error;
    }
  }

  async uploadDocument(data) {
    try {
      const existing = await docRepo.findByStage(data.team_id, data.stage);
      if (existing.length > 0) {
        data.version = existing[0].version + 1;
        await docRepo.update(existing[0]._id, { is_latest: false });
      }

      return await docRepo.create(data);
    } catch (error) {
      throw error;
    }
  }

  async getDocumentDetails(id) {
    try {
      const doc = await docRepo.findById(id);
      if (!doc) {
        const error = new Error('Document not found');
        error.statusCode = 404;
        error.code = 'DOCUMENT_NOT_FOUND';
        throw error;
      }
      return doc;
    } catch (error) {
      throw error;
    }
  }

  async deleteDocument(id) {
    try {
      const doc = await docRepo.findById(id);
      if (!doc) {
        const error = new Error('Document not found');
        error.statusCode = 404;
        error.code = 'DOCUMENT_NOT_FOUND';
        throw error;
      }

      if (doc.file_path) {
        const fullPath = resolveStoredPath(doc.file_path);
        if (fullPath) {
          try {
            await unlink(fullPath);
          } catch (fileError) {
            console.warn('[Document] Unable to remove file from disk:', fileError.message);
          }
        }
      }

      await docRepo.softDelete(id);
      return { deleted: true, id };
    } catch (error) {
      throw error;
    }
  }
}
