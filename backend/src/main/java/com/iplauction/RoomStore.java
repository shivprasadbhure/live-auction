package com.iplauction;
import java.time.Clock;
import org.springframework.jdbc.core.JdbcTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;

/** One atomic H2 row per room; a committed snapshot includes all financial state. */
final class RoomStore {
 private final JdbcTemplate jdbc; private final ObjectMapper json; private Engine engine;
 RoomStore(JdbcTemplate jdbc,ObjectMapper json){this.jdbc=jdbc;this.json=json;}
 Engine load(){
  jdbc.execute("CREATE TABLE IF NOT EXISTS auction_room (code VARCHAR(6) PRIMARY KEY, snapshot CLOB NOT NULL)");
  engine=new Engine(Clock.systemUTC(),this::save);
  jdbc.query("SELECT snapshot FROM auction_room",rs->{try{engine.restore(json.readValue(rs.getString(1),Engine.RoomData.class));}catch(JsonProcessingException ex){throw new IllegalStateException("Invalid saved auction room",ex);}});
  return engine;
 }
 private void save(Engine.Room room){try{
  String snapshot=json.writeValueAsString(engine.snapshot(room));
  jdbc.update("MERGE INTO auction_room (code,snapshot) KEY(code) VALUES (?,?)",room.code,snapshot);
 }catch(JsonProcessingException ex){throw new IllegalStateException("Cannot persist room",ex);}}
}
