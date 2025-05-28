import { Stack, Box, Typography, LinearProgress } from "@mui/material";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";

interface ProgressBarProps {
    maxCapacity: number;
    progress: number;
    unit: string;
    progressText: string;
    maxCapacityText: string;
    color?: string;
}
const ProgressBar = ({ maxCapacity, progress, unit, progressText, maxCapacityText, color }: ProgressBarProps) => {
    return (
        <Stack spacing={2} py={2}>
            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
        >
            <Typography variant="h6" fontWeight="medium" color={color}>
                {progress} {unit}
            </Typography>

            <Typography variant="body1" color="text.secondary">
                {progress} {progressText}
            </Typography>
        </Box>

        <LinearProgress
            variant="determinate"
            value={progress / maxCapacity * 100}
            sx={{
                height: 4,
                bgcolor: (color == "white")
                    ? "background.paperElevation2"
                    : "background.paperElevation2",
                "& .MuiLinearProgress-bar": {
                    bgcolor: (color == "white")
                    ? "primary.light"
                    : "action.disabled",
                },
            }}
        />

        <Stack direction="row" spacing={1.5} alignItems="center">
            <FiberManualRecordIcon
                sx={{
                    width: 11,
                    height: 11,
                    color: "#5b4d68",
                }}
            />
            <Typography
                variant="body2"
                color={color}
            >
                {maxCapacity} {maxCapacityText}
            </Typography>
        </Stack>
    </Stack>
    );
};

export default ProgressBar;