import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

interface Bookmark {
    char_icon: string;
    display_name: string;
    path: string;
}

function App(){
    const [path,setPath]=useState<string[]>([""]);
    const [files,setFiles]=useState<string[]>([]);

    async function getFilesInDir(dir:string) {
        setFiles(await invoke("get_files_from_dir",{dir}));
    }
    useEffect(()=>{
        if(path.length <= 1){
            setPath([""]);
        }
    },[path])

    return(
        <div className="container-fluid p-0 vh-100 d-flex flex-column" style={{fontFamily:"JetBrainsMono Nerd Font"}}>
            <header className="py-1 border-bottom d-flex justify-content-start gap-2 align-items-center">
                <div className="px-2">
                    <button>file</button>
                    <button>edit</button>
                </div>
                <div className="d-flex align-items-center flex-fill px-2 justify-content-center">
                    <div className="d-flex justify-content-center flex-shrink-1">
                        <button
                            onClick={() => {
                                
                            }}
                            >^</button>
                        <input
                            type="text"
                            style={{
                                //TODO
                            color: files.length > 0 && currentDir.endsWith("/") ? "white" : "red",
                            }}
                            value={path.join("/")} 
                            onChange={e=>{setPath([...path,e.currentTarget.value.replace("/","")])}}
                            />
                    </div>
                </div>
            </header>
            <section className="flex-grow-1 d-flex">
                <aside className="h-100 px-3 py-1 border-end d-flex flex-column gap-2 text-center">
                    <button onClick={()=>setPath(["~"])}>{'\udb80\udedc'} Home</button>
                    <button onClick={()=>setPath([])}>/</button>
                </aside>
                <main className="h-100 flex-grow-1 px-3 py-1">
                    {files.map((file,index) => {
                        return (
                            <div 
                                key={index}
                                // className="clickableFileItem"
                                className={file.charAt(file.length-1)==="/"?"clickableFileItem":"fileItem"}
                                onClick={()=>{
                                    if(file.charAt(file.length-1)==="/"){
                                        // setCurrentDir(currentDir+file);
                                        const dir = file.replace("/","");
                                        setPath([...path,dir]);
                                    }
                                }}
                                >
                                {file}
                            </div>);
                    })}
                </main>
            </section>
        </div>
    );
}
export default App;