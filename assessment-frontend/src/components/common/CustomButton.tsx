import { Button } from '@mui/material';
import type { ButtonProps } from '@mui/material';

interface CustomButtonProps extends ButtonProps {
    label: string;
}

const CustomButton = ({
    label,
    variant = 'contained',
    color = 'primary',
    ...props
}: CustomButtonProps) => {
    return (
        <Button
            variant={variant}
            color={color}
            {...props}
            sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: 2,
                px: 2.5,
                ...props.sx,
            }}
        >
            {label}
        </Button>
    );
};

export default CustomButton;