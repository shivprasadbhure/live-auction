package com.iplauction;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.scheduling.annotation.Scheduled;
@RestController @RequestMapping("/api")
public class AuctionApi {
 private final Engine e; public AuctionApi(Engine e){this.e=e;}
 @Scheduled(fixedDelay=200) public void tick(){e.tickAll();}
 record Create(String password){} record Join(String password,String name,String team){} record Approval(String team,boolean accept){} record Control(String action){} record Offer(int index,int amount){}
 @GetMapping("/health") public Map<String,String> health(){return Map.of("status","ok");}
 @PostMapping("/rooms") public Object create(@RequestBody Create x){return e.create(x.password());}
 @GetMapping("/rooms/{code}/teams") public Object teams(@PathVariable String code){return e.available(code);}
 @PostMapping("/rooms/{code}/join") public Object join(@PathVariable String code,@RequestBody Join x){return e.join(code,x.password(),x.name(),x.team());}
 @GetMapping("/rooms/{code}") public Object state(@PathVariable String code,@RequestHeader("X-Session") String t){return e.state(code,t);}
 @PostMapping("/rooms/{code}/approve") public void approve(@PathVariable String code,@RequestHeader("X-Session") String t,@RequestBody Approval x){e.approve(code,t,x.team(),x.accept());}
 @PostMapping("/rooms/{code}/ready") public void ready(@PathVariable String code,@RequestHeader("X-Session") String t){e.ready(code,t);}
 @PostMapping("/rooms/{code}/control") public void control(@PathVariable String code,@RequestHeader("X-Session") String t,@RequestBody Control x){e.control(code,t,x.action());}
 @PostMapping("/rooms/{code}/bid") public void bid(@PathVariable String code,@RequestHeader("X-Session") String t,@RequestBody Offer x){e.bid(code,t,x.index(),x.amount());}
 @ExceptionHandler(IllegalStateException.class) public ResponseEntity<?> unavailable(IllegalStateException ex){return ResponseEntity.status(503).body(Map.of("error","Auction storage unavailable; contact host"));}
 @ExceptionHandler(IllegalArgumentException.class) public ResponseEntity<?> invalid(IllegalArgumentException ex){return ResponseEntity.badRequest().body(Map.of("error",ex.getMessage()));}
}
