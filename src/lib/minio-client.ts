'use server';

import * as Minio from 'minio';

// MinIO client configuration
const getMinioClient = () => {
    const endpoint = process.env.MINIO_ENDPOINT || 'localhost';
    const port = parseInt(process.env.MINIO_PORT || '9000', 10);
    const useSSL = process.env.MINIO_USE_SSL === 'true';
    const accessKey = process.env.MINIO_ACCESS_KEY || '';
    const secretKey = process.env.MINIO_SECRET_KEY || '';

    if (!accessKey || !secretKey) {
        throw new Error('MinIO credentials not configured. Please set MINIO_ACCESS_KEY and MINIO_SECRET_KEY environment variables.');
    }

    return new Minio.Client({
        endPoint: endpoint,
        port: port,
        useSSL: useSSL,
        accessKey: accessKey,
        secretKey: secretKey,
    });
};

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || 'reports';

function buildProxyFileUrl(fileName: string) {
    return `/api/files?file=${encodeURIComponent(fileName)}`;
}

/**
 * Ensure bucket exists
 */
export async function ensureBucketExists() {
    try {
        const minioClient = getMinioClient();
        const exists = await minioClient.bucketExists(BUCKET_NAME);

        if (!exists) {
            await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
            console.log(`Bucket ${BUCKET_NAME} created successfully`);
        }

        return { success: true };
    } catch (error) {
        console.error('Error ensuring bucket exists:', error);
        return { success: false, error: 'Failed to ensure bucket exists' };
    }
}

/**
 * Upload file to MinIO
 */
export async function uploadFileToMinio(
    fileName: string,
    fileBuffer: Buffer,
    contentType: string = 'application/pdf'
) {
    try {
        const minioClient = getMinioClient();

        // Ensure bucket exists
        await ensureBucketExists();

        // Upload file
        await minioClient.putObject(
            BUCKET_NAME,
            fileName,
            fileBuffer,
            fileBuffer.length,
            {
                'Content-Type': contentType,
            }
        );

        return { success: true, url: buildProxyFileUrl(fileName), fileName };
    } catch (error) {
        console.error('Error uploading file to MinIO:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('MinIO Error Details:', {
            endpoint: process.env.MINIO_ENDPOINT,
            port: process.env.MINIO_PORT,
            bucket: BUCKET_NAME,
            error: errorMessage
        });
        return {
            success: false,
            error: `Failed to upload file to MinIO: ${errorMessage}`
        };
    }
}

/**
 * Get file URL through the Next.js proxy route so MinIO does not need to be public.
 */
export async function getFileUrl(fileName: string) {
    try {
        return { success: true, url: buildProxyFileUrl(fileName) };
    } catch (error) {
        console.error('Error getting file URL from MinIO:', error);
        return { success: false, error: 'Failed to get file URL' };
    }
}

/**
 * Delete file from MinIO
 */
export async function deleteFileFromMinio(fileName: string) {
    try {
        const minioClient = getMinioClient();
        await minioClient.removeObject(BUCKET_NAME, fileName);

        return { success: true };
    } catch (error) {
        console.error('Error deleting file from MinIO:', error);
        return { success: false, error: 'Failed to delete file' };
    }
}
