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

        // Generate file URL (presigned URL valid for 7 days)
        const url = await minioClient.presignedGetObject(BUCKET_NAME, fileName, 7 * 24 * 60 * 60);

        return { success: true, url, fileName };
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
 * Get file URL from MinIO
 * Replaces the internal MinIO endpoint with the public-facing URL (MINIO_PUBLIC_URL)
 * so the presigned link works for clients outside the Docker network.
 */
export async function getFileUrl(fileName: string) {
    try {
        const minioClient = getMinioClient();
        const url = await minioClient.presignedGetObject(BUCKET_NAME, fileName, 7 * 24 * 60 * 60);

        // Replace internal Docker hostname with the publicly accessible MinIO URL.
        // Set MINIO_PUBLIC_URL in .env / docker-compose, e.g.:
        //   MINIO_PUBLIC_URL=http://nvdcantho.com:9002
        const publicBase = process.env.MINIO_PUBLIC_URL;
        if (publicBase) {
            const parsed = new URL(url);
            const publicParsed = new URL(publicBase);
            parsed.protocol = publicParsed.protocol;
            parsed.hostname = publicParsed.hostname;
            parsed.port = publicParsed.port;
            return { success: true, url: parsed.toString() };
        }

        return { success: true, url };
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
