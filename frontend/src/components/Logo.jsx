import menabiliaIcon from "../assets/menabilia-icon.png";
import menabiliaLogo from "../assets/menabilia-logo.png";

export function Logo({ size = 40 }) {
  return (
    <img
      src={menabiliaIcon}
      alt="Menabilia"
      width={size}
      height={size}
      style={{ objectFit: "contain" }}
    />
  );
}

export function LogoFull({ width = 200 }) {
  return <img src={menabiliaLogo} alt="Menabilia" width={width} style={{ objectFit: "contain" }} />;
}
