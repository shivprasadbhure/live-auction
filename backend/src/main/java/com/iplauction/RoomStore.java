package com.iplauction;
import java.time.Clock;
import org.springframework.jdbc.core.JdbcTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;

/** One atomic database row per room; a committed snapshot includes all financial state. */
final class RoomStore {
 private final JdbcTemplate jdbc; private final ObjectMapper json; private Engine engine; private boolean postgres;
 RoomStore(JdbcTemplate jdbc,ObjectMapper json){this.jdbc=jdbc;this.json=json;}
 Engine load(){
  postgres=Boolean.TRUE.equals(jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Boolean>) c -> "PostgreSQL".equals(c.getMetaData().getDatabaseProductName())));
  jdbc.execute("CREATE TABLE IF NOT EXISTS auction_room (code VARCHAR(6) PRIMARY KEY, snapshot "+(postgres?"TEXT":"CLOB")+" NOT NULL)");
  engine=new Engine(Clock.systemUTC(),this::save);
  jdbc.query("SELECT snapshot FROM auction_room",rs->{try{engine.restore(json.readValue(rs.getString(1),Engine.RoomData.class));}catch(JsonProcessingException ex){throw new IllegalStateException("Invalid saved auction room",ex);}});
  return engine;
 }
 private void save(Engine.Room room){try{
  String snapshot=json.writeValueAsString(engine.snapshot(room));
  jdbc.update(postgres?"INSERT INTO auction_room (code,snapshot) VALUES (?,?) ON CONFLICT (code) DO UPDATE SET snapshot=EXCLUDED.snapshot":"MERGE INTO auction_room (code,snapshot) KEY(code) VALUES (?,?)",room.code,snapshot);
 }catch(JsonProcessingException ex){throw new IllegalStateException("Cannot persist room",ex);}}
}
