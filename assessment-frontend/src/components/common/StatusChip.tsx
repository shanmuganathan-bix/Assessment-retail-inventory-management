import { Chip } from '@mui/material';

interface StatusChipProps {
    status: string;
}

const StatusChip = ({ status }: StatusChipProps) => {
    const statusColor = (): 'success' | 'warning' | 'error' | 'info' | 'default' => {
        switch (status.toLowerCase()) {
            case 'active':
            case 'delivered':
            case 'completed':
                return 'success';

            case 'pending':
            case 'processing':
                return 'warning';

            case 'inactive':
            case 'cancelled':
            case 'rejected':
                return 'error';

            case 'shipped':
                return 'info';

            case 'low stock':
                return 'error';

            case 'available':
                return 'success';

            case 'stock in':
            case 'transfer in':
                return 'success';

            case 'stock out':
            case 'transfer out':
                return 'warning';

            default:
                return 'default';
        }
    };

    return (
        <Chip
            label={status}
            color={statusColor()}
            size="small"
            sx={{ fontWeight: 600, minWidth: 75 }}
        />
    );
};

export default StatusChip;