import { NextRequest, NextResponse } from 'next/server';
import * as Minio from 'minio';

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || 'reports';

function getMinioClient() {
    return new Minio.Client({
        endPoint: process.env.MINIO_ENDPOINT || 'localhost',
        port: parseInt(process.env.MINIO_PORT || '9000', 10),
        useSSL: process.env.MINIO_USE_SSL === 'true',
        accessKey: process.env.MINIO_ACCESS_KEY || '',
        secretKey: process.env.MINIO_SECRET_KEY || '',
    });
}

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const file = searchParams.get('file');

    if (!file) {
        return new NextResponse('Missing file parameter', { status: 400 });
    }

    try {
        const minioClient = getMinioClient();

        // Get object stat to read content type and size
        const stat = await minioClient.statObject(BUCKET_NAME, file);
        const contentType = stat.metaData?.['content-type'] || 'application/octet-stream';

        // Stream object from MinIO
        const stream = await minioClient.getObject(BUCKET_NAME, file);

        // Determine if browser can display inline (PDF) or must download (DOC/DOCX)
        const isViewable = contentType === 'application/pdf';
        const fileName = file.split('/').pop() || 'file';

        const headers = new Headers({
            'Content-Type': contentType,
            'Content-Disposition': isViewable
                ? `inline; filename="${fileName}"`
                : `attachment; filename="${fileName}"`,
            'Cache-Control': 'private, max-age=3600',
        });

        // Convert Node.js stream → Web ReadableStream
        const readable = new ReadableStream({
            start(controller) {
                stream.on('data', (chunk) => controller.enqueue(chunk));
                stream.on('end', () => controller.close());
                stream.on('error', (err) => controller.error(err));
            },
        });

        return new NextResponse(readable, { headers });
    } catch (error) {
        console.error('Error serving file from MinIO:', error);
        return new NextResponse('File not found', { status: 404 });
    }
}
