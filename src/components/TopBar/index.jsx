import React, {useState} from "react";
import { AppBar, Button, Toolbar, Typography } from "@mui/material";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import models from "../../modelData/models";
import "./styles.css";

function TopBar({ currentUser, onLogout }) {
  const [,page, userId] = useLocation().pathname.split("/");
  const photoOwner = currentUser && page === "photos" ? models.userModel(userId) : null;
  const [upLoading, setUpLoading] = useState(false);
  const [upLoadError, setUpLoadError] = useState("");
  const navigate = useNavigate();

  async function handleUpload(event){
    const file = event.target.files[0];

    if(!file) return;
    event.target.value = "";

    const formData = new FormData();

    formData.append("photo", file);

    setUpLoading(true);
    setUpLoadError("");

    try{
      const response = await fetch("/photos/new", {
        method: "POST",
        body: formData,
      })
      const data = await response.json();
      if(!response.ok){
        throw new Error(data.message || "Upload thất bại");
      }

      alert("Upload ảnh thành công");

      navigate(`/photos/${currentUser._id}`);
    }
    catch(error){
      setUpLoadError(error.message);
    }
    finally{
      setUpLoading(false);
    }
  }
  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar sx={{ gap: 2 }}>
        <Typography variant="h5" color="inherit" sx={{ flexGrow: 1 }}>
          Đỗ Hà Quân
        </Typography>
        {photoOwner && (
          <Typography>Photos of {photoOwner.first_name} {photoOwner.last_name}</Typography>
        )}
        <Typography>
          {currentUser ? `Hi ${currentUser.first_name}` : "Please Login"}
        </Typography>
        {currentUser && (
          <>
            <Button component="label" color="inherit" disabled={upLoading}>
              Add Photo
              <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload}></input>
            </Button>

            <Button color="inherit" onClick={onLogout}>Logout</Button>

            {upLoadError && (
              <Typography role="alert">{upLoadError}</Typography>
            )}
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
