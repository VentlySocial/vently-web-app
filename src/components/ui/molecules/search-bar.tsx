import {
    IconButton,
    TextField,
    Box
} from "@mui/material"

import { Search, Close } from "@mui/icons-material"

interface SearchProps {
    query: string;
    setQuery: (query: string) => void;
}

const SearchBar = ({ query, setQuery }: SearchProps) => {
    return (
        <Box 
            width="100%"
        >
            <form>
                <TextField
                    id="search-bar"
                    fullWidth
                    placeholder="Search"
                    variant="outlined"
                    value={query}
                    onInput={(event: React.FormEvent<HTMLInputElement>) => 
                        setQuery((event.target as HTMLInputElement).value)
                    }
                    slotProps={{
                        input: {
                        startAdornment: (
                            <Search
                                fontSize="small"
                                sx={{ color: "text.secondary", mr: 1 }}
                            />
                        ),
                        sx: {
                            backgroundColor: "#111928",
                            borderRadius: 1,
                            color: "gray.400",
                            "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "transparent",
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "transparent",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "transparent",
                            },
                        },
                        ...(query !== "" && {
                            endAdornment: (
                                <IconButton
                                    onClick={() => setQuery("")}
                                >
                                    <Close
                                        fontSize="small"
                                        sx={{ color: "text.secondary"}}
                                    />
                                </IconButton>
                            )
                        }),
                        },
                    }}
                    sx={{
                        "& .MuiInputBase-input": {
                        color: "text.secondary",
                        },
                    }}
                />
            </form>
        </Box>
    )
}

export default SearchBar;