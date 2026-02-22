import {useState} from "react";
import {createBug} from "../services/bugService";

const BugForm = ({onBugCreated})=>{
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");

  const handleSubmit = async (e)=>{
    e.preventDefault();
    setError("");

    try{
      await createBug({title, description, priority});
      setTitle("");
      setDescription("");
      setPriority("medium");
      onBugCreated();
    }catch(err){
      console.log(err);
      setError(err?.response?.data?.message ||"Failed to create bug");
    }
  }
  return(
    <>
    <form onSubmit = {handleSubmit} style = {{marginBottom: '1rem'}}>
    <h3>Create Bug</h3>
    {error && <p style = {{color: "red"}}>{error}</p>}
    <div>
      <label>Title</label>
      <input value = {title} onChange={(e)=>setTitle(e.target.value)}/>
    </div>
    <div>
      <label>Description</label>
      <textarea value = {description} onChange = {(e)=>setDescription(e.target.value)}/>
    </div>
    <div>
      <label>Priority</label>
      <select value = {priority} onChange = {(e)=>setPriority(e.target.value)}>
        <option value = "low">LOW</option>
        <option value = "medium">MEDIUM</option>
        <option value = "high">HIGH</option>
      </select>
    </div>
    <button type = "submit" style = {{marginTop: "1rem"}}>SUBMIT</button>
    </form>
    </>
  )
};

export default BugForm;