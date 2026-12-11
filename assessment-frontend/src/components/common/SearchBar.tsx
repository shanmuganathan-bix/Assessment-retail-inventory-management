import { InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    fullWidth?: boolean;
}

const SearchBar = ({
    value,
    onChange,
    placeholder = 'Search...',
    fullWidth = false,
}: SearchBarProps) => {
    return (
        <TextField
            size="small"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            fullWidth={fullWidth}
            sx={{ minWidth: { xs: '100%', sm: 260 } }}
            slotProps={{
                input: {
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon fontSize="small" color="action" />
                        </InputAdornment>
                    ),
                },
            }}
        />
    );
};

export default SearchBar;