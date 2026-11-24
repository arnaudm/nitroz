#!/usr/bin/env bash
# Préparation du serveur (Ubuntu LTS), une fois, en root :
#   ssh root@<IP> 'bash -s' < deploy/bootstrap.sh
# Reprend la clé SSH de root (posée par l'hébergeur) pour l'utilisateur deploy, puis ferme l'accès root.
set -euo pipefail

if [ ! -s /root/.ssh/authorized_keys ]; then
  echo "bootstrap: aucune clé dans /root/.ssh/authorized_keys" >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
apt-get update -q
apt-get upgrade -yq
apt-get install -yq curl ufw unattended-upgrades

command -v docker > /dev/null || curl -fsSL https://get.docker.com | sh

id deploy > /dev/null 2>&1 || useradd --create-home --shell /bin/bash --groups docker deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
echo 'deploy ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/deploy
chmod 440 /etc/sudoers.d/deploy

cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF

ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw --force enable

# préfixe 00- : sshd garde la première valeur lue, avant 50-cloud-init.conf
cat > /etc/ssh/sshd_config.d/00-nitroz.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
EOF
sshd -t
systemctl restart ssh

echo "bootstrap: ok — se connecter désormais avec l'utilisateur deploy"
