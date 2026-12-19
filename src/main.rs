use std::{
    fs,
    io::{self, Read, Write},
    path::Path,
};
use tiny_http::{Header, Method, Request, Response, Server};
const LIMIT: u64 = 20_000_000;
fn clip(name: &str) -> bool {
    name.split_once('.').is_some_and(|(n, e)| {
        n.parse::<u64>().is_ok()
            && n.bytes().all(|c| c.is_ascii_digit())
            && matches!(e, "mp4" | "webm")
    })
}
fn api(req: &mut Request) -> Result<String, u16> {
    let mut names: Vec<_> = fs::read_dir("clips")
        .map_err(|_| 500u16)?
        .flatten()
        .filter_map(|f| f.file_name().into_string().ok())
        .filter(|n| clip(n))
        .collect();
    names.sort();
    if req.method() == &Method::Get {
        return Ok(format!(
            "[{}]",
            names
                .iter()
                .map(|n| format!("\"/clips/{n}\""))
                .collect::<Vec<_>>()
                .join(",")
        ));
    }
    if req.method() != &Method::Post
        || !req
            .headers()
            .iter()
            .any(|h| h.field.equiv("X-Grass") && h.value.as_str() == "1")
    {
        return Err(403);
    }
    if names.len() >= 50 {
        return Err(507);
    }
    let ext = match req
        .headers()
        .iter()
        .find(|h| h.field.equiv("Content-Type"))
        .map(|h| h.value.as_str())
    {
        Some("video/mp4") => "mp4",
        Some("video/webm") => "webm",
        _ => return Err(415),
    };
    let mut bytes = vec![];
    req.as_reader()
        .take(LIMIT + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| 400u16)?;
    if bytes.is_empty() || bytes.len() as u64 > LIMIT {
        return Err(413);
    }
    let id = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_micros();
    let path = format!("clips/{id}.{ext}");
    fs::File::create_new(&path)
        .and_then(|mut f| f.write_all(&bytes))
        .map_err(|_| 500u16)?;
    Ok(format!("\"/{path}\""))
}
fn serve(mut req: Request) -> io::Result<()> {
    let url = req.url().split('?').next().unwrap();
    if url == "/api/clips" {
        return match api(&mut req) {
            Ok(body) => req.respond(
                Response::from_string(body)
                    .with_header(Header::from_bytes("Content-Type", "application/json").unwrap()),
            ),
            Err(code) => req.respond(Response::empty(code)),
        };
    }
    let path = match url {
        "/" => "dist/index.html".into(),
        s if s.starts_with("/clips/") && clip(&s[7..]) => s[1..].to_owned(),
        s if s.starts_with('/') && !s[1..].contains(['/', '\\', ':']) && !s.contains("..") => {
            format!("dist{s}")
        }
        _ => return req.respond(Response::empty(404)),
    };
    let mime = match Path::new(&path).extension().and_then(|e| e.to_str()) {
        Some("js") => "text/javascript",
        Some("css") => "text/css",
        Some("html") => "text/html",
        Some("webm") => "video/webm",
        Some("mp4") => "video/mp4",
        _ => return req.respond(Response::empty(404)),
    };
    match fs::File::open(path) {
        Ok(f) => req.respond(
            Response::from_file(f)
                .with_header(Header::from_bytes("Content-Type", mime).unwrap())
                .with_header(Header::from_bytes("X-Content-Type-Options", "nosniff").unwrap()),
        ),
        Err(_) => req.respond(Response::empty(404)),
    }
}
fn main() {
    fs::create_dir_all("clips").unwrap();
    let server = Server::http("127.0.0.1:8080").unwrap();
    println!("http://127.0.0.1:8080");
    for req in server.incoming_requests() {
        if let Err(e) = serve(req) {
            eprintln!("{e}")
        }
    }
}
#[test]
fn filenames() {
    assert!(clip("123.webm"));
    assert!(!clip("../1.mp4"));
    assert!(!clip("1.html"))
}
