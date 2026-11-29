import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { useUserCss } from "./hooks/useUserCss";

interface FileEntry {
    name: String,
    is_dir: boolean,
}
// interface Bookmark {
//     char_icon: string;
//     display_name: string;
//     path: string;
// }

function App(){
    useUserCss();
    const [path,setPath]=useState<string[]>([""]);
    const setPathWrapper = async (newPath:string)=>{
        if (newPath=="~") newPath = await getHomeDir();
        if (newPath=="") newPath = "/";
        const newPathArray = newPath.split("/").filter((segment, index) => {
            return segment !== "" || index === 0;
        })
        setPath(newPathArray);
    }
    const [pathString,setPathString]=useState<string>("/");
    const [files,setFiles]=useState<FileEntry[]>([]);

    const [isValidDir, setIsValidDir] = useState<boolean>(true);

    async function getFilesInDir(dir: string): Promise<boolean> {
        try {
            const result = await invoke<FileEntry[]>("get_files_in_dir", { dir });
            console.log("Received files:", result);
            setFiles(result);
            return true;
        } catch (error) {
            console.error("Tauri error:", error);
            return false;
        }
    }
    async function isDir(dir: string): Promise<boolean> {
        try {
            const result = await invoke<boolean>("is_dir", { dir });
            console.log(dir,result?" is a dir":" is not a dir");
            return result;
        } catch (error) {
            console.error("Tauri error:", error);
            return false;
        }
    }
    async function getHomeDir() {
        try {
            const res = await invoke<string>("get_home_dir");
            console.log("home dir => ",res);
            return res;
        } catch (error) {
            console.error("Tauri error:", error);
            return "";
        }
    }
    

    useEffect(() => {
        const currentPath = path.join("/") || "/";

        setPathString(currentPath);
        getFilesInDir(currentPath);
    }, [path]);
    useEffect(() => {
        let cancelled = false;

        async function checkDir() {
            const result = await isDir(pathString);

            if (!cancelled) {
                setIsValidDir(result);
            }
        }

        checkDir();

        return () => {
            cancelled = true;
        };
    }, [pathString]);

    return(
        <div 
            className="container-fluid p-0 vh-100 d-flex flex-column" 
            style={{fontFamily:"JetBrainsMono Nerd Font"}}
            onContextMenu={e => e.preventDefault()}
            >
            <header className="py-1 border-bottom d-flex justify-content-start gap-2 align-items-center">
                <div className="px-2">
                    <button>file</button>
                    <button>edit</button>
                </div>
                <div className="d-flex align-items-center flex-fill px-2 justify-content-center">
                    <div className="d-flex justify-content-center flex-shrink-1">
                        <button
                            onClick={() => {
                                const newPath = [...path];
                                if(newPath.length>1)
                                newPath.pop();
                                setPath(newPath);
                            }}
                            >^</button>
                        <input
                            type="text"
                            style={{color: isValidDir ? "white" : "red"}}
                            value={pathString} 
                            // onChange={e=>{
                            //     const newPath = e.currentTarget.value.endsWith("/")
                            //         ? e.currentTarget.value.slice(0, -1)
                            //         : e.currentTarget.value;

                            //     setPathString(newPath);
                            //     setPath(newPath.split("/"));
                            // }}
                            onChange={e => {
                                setPathString(e.currentTarget.value);
                            }}
                            onKeyDown={async (e) =>  {
                                if (e.key !== "Enter") return;
                                const newPath = e.currentTarget.value;
                                if(!(await isDir(newPath))) return;
                                setPath(
                                    newPath.split("/").filter((segment, index) => {
                                        // Preserve the initial empty segment for absolute paths
                                        return segment !== "" || index === 0;
                                    })
                                );
                            }}
                            />
                    </div>
                </div>
            </header>
            <section className="flex-grow-1 d-flex">
                <aside className="h-100 px-3 py-1 border-end d-flex flex-column gap-2 text-center">
                    <button onClick={async ()=>setPathWrapper("~")}>{'\udb80\udedc'} Home</button>
                    <button onClick={()=>setPathWrapper("/")}>/</button>
                </aside>
                <main className="h-100 flex-grow-1 px-3 py-1">
                    {files.map((file,index) => {
                        return (
                            <div 
                                key={index}
                                // className="clickableFileItem"
                                className={file.is_dir?"dir":"file"}
                                onClick={()=>{
                                    if(file.is_dir){
                                        const dir = file.name.toString();
                                        console.log("|DEBUG| clicked on: ",[...path,dir])
                                        setPath([...path,dir]);
                                    }
                                }}
                                onContextMenu={async e => {
                                    e.preventDefault();

                                    const copied = pathString+"/"+file.name.toString();
                                    await navigator.clipboard.writeText(copied);
                                    console.log("Copied:", copied);
                                }}
                                >
                                {file.is_dir ? file.name+"/" : file.name}
                            </div>);
                    })}
                </main>
            </section>
        </div>
    );
}
export default App;