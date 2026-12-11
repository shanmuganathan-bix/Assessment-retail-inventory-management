import {
    Box,
    Card,
    CardContent,
    Typography,
} from '@mui/material';

import type { ReactNode } from 'react';

interface SummaryCardProps {
    title: string;
    value: string | number;
    subtitle: string;
    icon: ReactNode;
    iconColor: string;
    iconBackground: string;
}

function SummaryCard({
    title,
    value,
    subtitle,
    icon,
    iconColor,
    iconBackground,
}: SummaryCardProps) {
    return (
        <Card
            elevation={0}
            sx={{
                border: '1px solid #e8ebf0',
                borderRadius: 3,
                height: '100%',
            }}
        >
            <CardContent sx={{ p: 2.5 }}>
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                >
                    <Box>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            fontWeight={500}
                        >
                            {title}
                        </Typography>

                        <Typography
                            variant="h4"
                            fontWeight={700}
                            color="#182b52"
                            sx={{ mt: 1.5 }}
                        >
                            {value}
                        </Typography>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', mt: 1 }}
                        >
                            {subtitle}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: iconBackground,
                            color: iconColor,
                        }}
                    >
                        {icon}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

export default SummaryCard;