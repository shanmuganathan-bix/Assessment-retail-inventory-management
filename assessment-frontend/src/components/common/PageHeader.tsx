import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: ReactNode;
}

const PageHeader = ({
    title,
    description,
    action,
}: PageHeaderProps) => {
    return (
        <Box
            display="flex"
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            flexDirection={{ xs: 'column', sm: 'row' }}
            gap={2}
            mb={3}
        >
            <Box>
                <Typography variant="h5" fontWeight={700}>
                    {title}
                </Typography>

                {description && (
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        {description}
                    </Typography>
                )}
            </Box>

            {action && (
                <Box display="flex" alignItems="center" gap={1}>
                    {action}
                </Box>
            )}
        </Box>
    );
};

export default PageHeader;