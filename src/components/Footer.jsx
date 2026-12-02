function Footer({ storageError }) {
  return (
    <footer>
      {storageError || "Made By Re ware."}
    </footer>
  );
}

export default Footer;
