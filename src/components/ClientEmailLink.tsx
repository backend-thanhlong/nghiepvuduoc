'use client';

import { useEffect, useState } from 'react';

type ClientEmailLinkProps = {
    user: string;
    domain: string;
    className?: string;
};

export default function ClientEmailLink({ user, domain, className }: ClientEmailLinkProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <span className={className}>{user} [at] {domain}</span>;
    }

    const email = `${user}@${domain}`;

    return (
        <a href={`mailto:${email}`} className={className}>
            {email}
        </a>
    );
}
