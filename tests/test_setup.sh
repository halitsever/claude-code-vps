# Tests for the firewall parts of lib/setup.sh.

test_firewall_tailscale_mode() {
  stub ufw 'exit 0'
  stub apt-get 'exit 0'
  FIREWALL=tailscale
  assert_ok step_firewall
  assert_fail grep -q 'allow OpenSSH' "$STUB_LOG"
  assert_fail grep -q 'allow 53389' "$STUB_LOG"
  assert_ok grep -qx 'ufw allow in on tailscale0' "$STUB_LOG"
}

test_firewall_public_mode_unchanged() {
  stub ufw 'exit 0'
  stub apt-get 'exit 0'
  FIREWALL=public RDP_PUBLIC=1 RDP_PORT=53389
  assert_ok step_firewall
  assert_ok grep -qx 'ufw allow OpenSSH' "$STUB_LOG"
  assert_ok grep -q 'ufw allow 53389/tcp' "$STUB_LOG"
}

test_conf_roundtrip_keeps_firewall() {
  SETUP_CONF=$TMP/conf FIREWALL=tailscale
  save_setup_conf
  unset FIREWALL
  . "$SETUP_CONF"
  assert_eq "$FIREWALL" tailscale
}

test_summary_shows_tailnet_ip_when_locked_down() {
  stub curl 'echo 188.132.232.187'
  stub tailscale '[[ $1 == ip ]] && echo 100.121.162.28'
  FIREWALL=tailscale TARGET_USER=dev RDP_PORT=53389
  assert_ok grep -q 'ssh dev@100.121.162.28' <(summary)
  assert_fail grep -q 188.132.232.187 <(summary)
}

test_summary_shows_public_ip_by_default() {
  stub curl 'echo 188.132.232.187'
  FIREWALL=public TARGET_USER=dev RDP_PORT=53389
  assert_ok grep -q 'ssh dev@188.132.232.187' <(summary)
}

test_summary_survives_tailscale_down() {
  stub curl 'echo 188.132.232.187'
  stub tailscale 'exit 1'
  FIREWALL=tailscale TARGET_USER=dev RDP_PORT=53389
  assert_ok summary
}

test_apps_installs_chrome_on_arm64() {
  stub dpkg 'echo arm64'
  stub apt-cache 'exit 1'
  has() { return 1; }
  DRY_RUN=1 TARGET_USER=dev assert_ok step_apps
  assert_ok grep -q 'apt-get install -y -q google-chrome-stable' "$TMP/out"
}

test_apps_skips_chrome_on_other_arches() {
  stub dpkg 'echo riscv64'
  stub apt-cache 'exit 1'
  has() { return 1; }
  DRY_RUN=1 TARGET_USER=dev assert_ok step_apps
  assert_fail grep -q google-chrome-stable "$TMP/out"
}

test_user_step_survives_password_generation() {
  stub id 'exit 1'
  stub adduser 'exit 0'
  stub usermod 'exit 0'
  stub chpasswd 'cat >"$TMP_PASS"'
  stub getent "echo dev:x:1000:1000::$TMP/home:/bin/bash"
  export TMP_PASS=$TMP/pass
  TARGET_USER=dev ASSUME_YES=1
  assert_ok step_user
  assert_ok grep -Eqx 'dev:[A-Za-z0-9]{20}' "$TMP_PASS"
}

test_dry_run_survives_a_user_that_does_not_exist_yet() {
  stub id 'exit 1'
  stub getent 'exit 2'
  TARGET_USER=dev ASSUME_YES=1
  DRY_RUN=1 assert_ok step_user
  assert_eq "$(DRY_RUN=1 user_home dev)" /home/dev
  DRY_RUN=0 assert_fail user_home dev
}
