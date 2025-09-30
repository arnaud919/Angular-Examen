package com.hb.cda.springorm.controller;

import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import javax.imageio.ImageIO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.hb.cda.springorm.entity.Comment;
import com.hb.cda.springorm.entity.Picture;
import com.hb.cda.springorm.entity.User;
import com.hb.cda.springorm.repository.PictureRepository;

import jakarta.validation.Valid;
import net.coobird.thumbnailator.Thumbnails;
import net.coobird.thumbnailator.geometry.Positions;

@RestController
@RequestMapping("/api/picture")
public class PictureController {

    @Autowired
    private PictureRepository repo;

    @Value("${app.upload-dir}")
    private String uploadDir;

    @GetMapping
    public Page<Picture> all(@RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int pageNumber,
            @RequestParam(defaultValue = "5") int pageSize) {
        if (pageSize > 30) {
            pageSize = 30;
        }
        Pageable page = Pageable.ofSize(pageSize).withPage(pageNumber);
        if (search != null) {
            return repo.search(search, page);
        }
        return repo.findAll(page);
    }

    @GetMapping("/{id}")
    public Picture one(@PathVariable int id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Picture add(@Valid @RequestBody Picture picture, @AuthenticationPrincipal User user) {
        picture.setCreatedAt(LocalDateTime.now());
        picture.setAuthor(user);
        repo.save(picture);
        return picture;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable int id, @AuthenticationPrincipal User user) {
        Picture pic = one(id);
        if (!pic.getAuthor().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your picture");
        }
        repo.delete(pic);
    }

    @PutMapping("/{id}")
    public Picture update(@PathVariable int id, @Valid @RequestBody Picture picture,
            @AuthenticationPrincipal User user) {
        Picture toUpdate = one(id);
        if (!toUpdate.getAuthor().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your picture");
        }
        toUpdate.setImage(picture.getImage());
        toUpdate.setDescription(picture.getDescription());
        toUpdate.setTitle(picture.getTitle());
        repo.save(toUpdate);
        return toUpdate;

    }

  @PostMapping("/upload")
  public Map<String, String> upload(@RequestParam("image") MultipartFile image) {
    String renamed = java.util.UUID.randomUUID() + ".jpg";

    try {
      Path dir = getUploadFolder(); // crée si besoin
      // Lis le fichier UNE seule fois (évite de rouvrir le stream deux fois)
      BufferedImage src = ImageIO.read(image.getInputStream());

      Thumbnails.of(src)
          .width(900)
          .outputFormat("jpg")
          .toFile(dir.resolve(renamed).toFile());

      Thumbnails.of(src)
          .size(200, 200)
          .crop(Positions.CENTER)
          .outputFormat("jpg")
          .toFile(dir.resolve("thumbnail-" + renamed).toFile());

      return Map.of("filename", renamed);
    } catch (IOException e) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload error", e);
    }
  }

    /**
     * Méthode qui récupère le lien vers le dossier d'uploads et le crée s'il
     * n'existe pas. Il est ici configuré pour le mettre dans le dossier
     * resources/static qui existe et est servi automatiquement par Spring Boot
     *
     * @return
     */
  private Path getUploadFolder() throws IOException {
    Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
    Files.createDirectories(dir);
    return dir;
  }

    @GetMapping("/{id}/comment")
    public List<Comment> getComments(@PathVariable int id) {
        Picture picture = one(id);
        return picture.getComments();
    }

    @PatchMapping("/{id}/like")
    public Picture like(@PathVariable int id, @AuthenticationPrincipal User user) {
        Picture picture = one(id);

        if (!picture.getLikes().removeIf(item -> item.getId().equals(user.getId()))) {
            picture.getLikes().add(user);
        }
        repo.save(picture);
        return picture;
    }

    @GetMapping("/user/{idUser}")
    public Page<Picture> getUserPictures(@PathVariable int idUser,
            @RequestParam(defaultValue = "0") int pageNumber,
            @RequestParam(defaultValue = "5") int pageSize) {
        if (pageSize > 30) {
            pageSize = 30;
        }
        Pageable page = Pageable.ofSize(pageSize).withPage(pageNumber);
        return repo.findByUserId(idUser, page);
        // Même chose avec un findAll par Example qui ne nécessite pas de faire une
        // requête custom dans
        // le repository, un poil moins optimisée et réutilisable que la manière au
        // dessus
        // User user = userRepo.findById(idUser)
        // .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        // Picture picture = new Picture();
        // picture.setAuthor(user);
        // if(pageSize > 30){
        // pageSize = 30;
        // }
        // Pageable page = Pageable.ofSize(pageSize).withPage(pageNumber);
        // return repo.findAll(Example.of(picture), page);

    }
}
