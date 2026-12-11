import { Box, Typography } from '@mui/material';

function Footer() {
    return (
        <Box
            component="footer"
            sx={{
                py: 2,
                mt: 'auto',
                borderTop: '1px solid #e8ebf0',
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1,
            }}
        >
            <Typography variant="caption" color="text.secondary">
                © 2026 Assessment Retail
            </Typography>

            <Typography variant="caption" color="text.secondary">
                Inventory Management System
            </Typography>
        </Box>
    );
}

export default Footer;