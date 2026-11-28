FROM node:slim

# Install system dependencies + ca-certificates (needed by curl in slim)
RUN apt-get update && apt-get install -y \
    ca-certificates \
    curl \
    wget \
    file \
    build-essential \
    libwebkit2gtk-4.1-dev \
    libxdo-dev \
    libssl-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Rust globally so non-root (-u) users can run cargo
ENV RUSTUP_HOME=/usr/local/rustup \
    CARGO_HOME=/usr/local/cargo \
    PATH=/usr/local/cargo/bin:$PATH

RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --no-modify-path \
    && chmod -R a+w /usr/local/rustup /usr/local/cargo
