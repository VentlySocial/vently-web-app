import { Avatar, Typography } from "@mui/material"

const UserAvatar = () => {
    //TODO: make it clickable and route to user profile
    return (
        <Avatar
        sx={{
        width: 40,
        height: 40,
        bgcolor: "components.avatar.fill",
        }}
    >
        <Typography
            sx={{
                fontSize: "20px",
                fontWeight: 400,
                letterSpacing: "0.14px",
                lineHeight: "20px",
                color: "background.paper",
            }}
        >
            OP
        </Typography>
    </Avatar>
    )
}

export default UserAvatar