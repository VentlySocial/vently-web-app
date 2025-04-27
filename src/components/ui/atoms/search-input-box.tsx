import SearchIcon from "@mui/icons-material/Search";
import { Autocomplete, Box, InputAdornment, TextField } from "@mui/material";
import React from "react";

const Search = () => {
    return (
        <Box sx={{ maxWidth: 724 }}>
        <Autocomplete
            freeSolo
            options={[]}
            renderInput={(params) => (
            <TextField
                {...params}
                placeholder="Search"
                variant="outlined"
                fullWidth
                InputProps={{
                ...params.InputProps,
                startAdornment: (
                    <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                    </InputAdornment>
                ),
                sx: {
                    backgroundColor: "#111928",
                    borderRadius: 1,
                    color: "#9CA3AF", // gray-400 equivalent
                    "& .MuiOutlinedInput-notchedOutline": {
                    border: "none",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                    border: "none",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    border: "none",
                    },
                    height: 37,
                    padding: "8px 16px",
                },
                }}
                sx={{
                "& ::placeholder": {
                    color: "#9CA3AF",
                    opacity: 1,
                },
                "& .MuiAutocomplete-endAdornment": {
                    display: "none",
                },
                }}
            />
            )}
        />
        </Box>
    );
};

export default Search;
